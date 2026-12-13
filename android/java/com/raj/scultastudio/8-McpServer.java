package com.raj.scultastudio;

import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * A very small HTTP server that speaks MCP (JSON-RPC 2.0) over the phone's Wi-Fi.
 * Requests are forwarded into the WebView, where the Sculta WASM engine lives.
 */
public class McpServer {

    private static final String TAG = "ScultaMcp";

    public interface JsCaller {
        String call(String payloadJson);
    }

    private final int port;
    private final String token;
    private final JsCaller caller;
    private ServerSocket server;
    private volatile boolean running;
    private Thread acceptThread;

    public McpServer(int port, String token, JsCaller caller) {
        this.port = port;
        this.token = token;
        this.caller = caller;
    }

    public void start() throws IOException {
        server = new ServerSocket();
        server.setReuseAddress(true);
        server.bind(new InetSocketAddress(port));
        running = true;
        acceptThread = new Thread(this::acceptLoop, "sculta-mcp");
        acceptThread.setDaemon(true);
        acceptThread.start();
    }

    public void stop() {
        running = false;
        try {
            if (server != null) server.close();
        } catch (IOException ignored) {
        }
    }

    private void acceptLoop() {
        while (running) {
            try {
                final Socket socket = server.accept();
                Thread t = new Thread(() -> handle(socket), "sculta-mcp-conn");
                t.setDaemon(true);
                t.start();
            } catch (IOException e) {
                if (running) Log.w(TAG, "accept: " + e.getMessage());
            }
        }
    }

    private void handle(Socket socket) {
        try {
            socket.setSoTimeout(120000);
            InputStream in = socket.getInputStream();
            OutputStream out = socket.getOutputStream();

            byte[] head = readHead(in);
            if (head == null) return;
            String[] lines = new String(head, StandardCharsets.UTF_8).split("\r\n");
            if (lines.length == 0) return;
            String[] first = lines[0].split(" ");
            String method = first.length > 0 ? first[0] : "GET";
            String path = first.length > 1 ? first[1] : "/";

            Map<String, String> headers = new HashMap<>();
            for (int i = 1; i < lines.length; i++) {
                int c = lines[i].indexOf(':');
                if (c > 0) headers.put(lines[i].substring(0, c).trim().toLowerCase(Locale.US), lines[i].substring(c + 1).trim());
            }
            int len = 0;
            try {
                len = Integer.parseInt(headers.getOrDefault("content-length", "0"));
            } catch (NumberFormatException ignored) {
            }
            byte[] body = readBody(in, len);

            if ("OPTIONS".equalsIgnoreCase(method)) {
                respond(out, 204, "No Content", "text/plain", new byte[0]);
                return;
            }

            String query = "";
            int q = path.indexOf('?');
            if (q >= 0) {
                query = path.substring(q + 1);
                path = path.substring(0, q);
            }

            if ("GET".equalsIgnoreCase(method) && ("/".equals(path) || "/health".equals(path))) {
                String json = "{\"name\":\"sculta-phone\",\"version\":\"1.0.0\",\"ok\":true,\"mcp\":\"/mcp\",\"auth\":\"Bearer token required\"}";
                respond(out, 200, "OK", "application/json", json.getBytes(StandardCharsets.UTF_8));
                return;
            }

            if (!"POST".equalsIgnoreCase(method)) {
                respond(out, 405, "Method Not Allowed", "text/plain", "use POST /mcp".getBytes(StandardCharsets.UTF_8));
                return;
            }

            if (!authorized(headers, query)) {
                respond(out, 401, "Unauthorized", "application/json",
                        "{\"error\":\"unauthorized\",\"hint\":\"send Authorization: Bearer <token from the app>\"}".getBytes(StandardCharsets.UTF_8));
                return;
            }

            String bodyText = new String(body, StandardCharsets.UTF_8).trim();
            JSONObject req;
            try {
                req = new JSONObject(bodyText);
            } catch (Exception e) {
                respond(out, 400, "Bad Request", "application/json",
                        "{\"jsonrpc\":\"2.0\",\"id\":null,\"error\":{\"code\":-32700,\"message\":\"parse error\"}}".getBytes(StandardCharsets.UTF_8));
                return;
            }

            if (!req.has("id") || req.isNull("id")) {
                respond(out, 202, "Accepted", "application/json", new byte[0]);
                return;
            }

            JSONObject resp = dispatch(req);
            respond(out, 200, "OK", "application/json", resp.toString().getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            Log.w(TAG, "handle: " + e);
        } finally {
            try {
                socket.close();
            } catch (IOException ignored) {
            }
        }
    }

    private boolean authorized(Map<String, String> headers, String query) {
        if (token == null || token.isEmpty()) return false;
        String auth = headers.get("authorization");
        if (auth != null) {
            String v = auth.trim();
            if (v.toLowerCase(Locale.US).startsWith("bearer ")) v = v.substring(7).trim();
            if (v.equals(token)) return true;
        }
        String h = headers.get("x-sculta-token");
        if (h != null && h.trim().equals(token)) return true;
        if (query != null) {
            for (String kv : query.split("&")) {
                int i = kv.indexOf('=');
                if (i > 0 && kv.substring(0, i).equals("token") && kv.substring(i + 1).equals(token)) return true;
            }
        }
        return false;
    }

    private JSONObject dispatch(JSONObject req) {
        JSONObject resp = new JSONObject();
        Object id = req.opt("id");
        try {
            resp.put("jsonrpc", "2.0");
            resp.put("id", id);
            String method = req.optString("method", "");
            JSONObject params = req.optJSONObject("params");
            if (params == null) params = new JSONObject();

            if ("initialize".equals(method)) {
                String pv = params.optString("protocolVersion", "2024-11-05");
                JSONObject result = new JSONObject();
                result.put("protocolVersion", pv);
                result.put("capabilities", new JSONObject().put("tools", new JSONObject().put("listChanged", false)));
                result.put("serverInfo", new JSONObject().put("name", "sculta-phone").put("version", "1.0.0"));
                result.put("instructions",
                        "Sculta Studio on the phone: a 3D modeling engine (Sculta-Pipe language, millimetres). "
                                + "Use sculta_get_script to read the current model, sculta_eval to test code without touching the scene, "
                                + "sculta_set_script to build on the phone screen, and sculta_export / sculta_render to save files.");
                resp.put("result", result);
            } else if ("tools/list".equals(method)) {
                resp.put("result", new JSONObject().put("tools", tools()));
            } else if ("tools/call".equals(method)) {
                String name = params.optString("name", "");
                JSONObject args = params.optJSONObject("arguments");
                if (args == null) args = new JSONObject();
                JSONObject payload = new JSONObject().put("tool", name).put("args", args);
                String raw = caller.call(payload.toString());
                JSONObject parsed;
                try {
                    parsed = new JSONObject(raw == null ? "{}" : raw);
                } catch (Exception e) {
                    parsed = new JSONObject().put("text", raw == null ? "" : raw);
                }
                String text = parsed.optString("text", "");
                boolean isError = parsed.optBoolean("isError", false);
                JSONArray content = new JSONArray();
                content.put(new JSONObject().put("type", "text").put("text", text));
                resp.put("result", new JSONObject().put("content", content).put("isError", isError));
            } else if ("ping".equals(method)) {
                resp.put("result", new JSONObject());
            } else if ("resources/list".equals(method)) {
                resp.put("result", new JSONObject().put("resources", new JSONArray()));
            } else if ("prompts/list".equals(method)) {
                resp.put("result", new JSONObject().put("prompts", new JSONArray()));
            } else if (method.startsWith("notifications/")) {
                resp.put("result", new JSONObject());
            } else {
                resp.put("error", new JSONObject().put("code", -32601).put("message", "unknown method: " + method));
            }
        } catch (Exception e) {
            try {
                resp.put("error", new JSONObject().put("code", -32603).put("message", String.valueOf(e.getMessage())));
            } catch (Exception ignored) {
            }
        }
        return resp;
    }

    private JSONArray tools() throws Exception {
        JSONArray arr = new JSONArray();
        arr.put(new JSONObject()
                .put("name", "sculta_get_script")
                .put("description", "Read the Sculta-Pipe script of the model currently open on the phone.")
                .put("inputSchema", new JSONObject().put("type", "object").put("properties", new JSONObject())));

        JSONObject codeProp = new JSONObject().put("type", "string").put("description", "Sculta-Pipe script, millimetres, one named part per line.");
        arr.put(new JSONObject()
                .put("name", "sculta_eval")
                .put("description", "Test a Sculta-Pipe script without changing what is on the phone screen. Returns invariants (verts, faces, watertight, volume).")
                .put("inputSchema", new JSONObject().put("type", "object")
                        .put("properties", new JSONObject().put("code", codeProp))
                        .put("required", new JSONArray().put("code"))));

        arr.put(new JSONObject()
                .put("name", "sculta_set_script")
                .put("description", "Replace the model on the phone with this script and show it immediately. Returns the build result.")
                .put("inputSchema", new JSONObject().put("type", "object")
                        .put("properties", new JSONObject().put("code", codeProp))
                        .put("required", new JSONArray().put("code"))));

        arr.put(new JSONObject()
                .put("name", "sculta_inspect")
                .put("description", "Inspect the current model: parts, vertices, faces, watertightness, volume.")
                .put("inputSchema", new JSONObject().put("type", "object").put("properties", new JSONObject())));

        arr.put(new JSONObject()
                .put("name", "sculta_export")
                .put("description", "Export the current model to the phone's Downloads/ScultaStudio folder. Returns the saved path.")
                .put("inputSchema", new JSONObject().put("type", "object")
                        .put("properties", new JSONObject().put("format", new JSONObject()
                                .put("type", "string")
                                .put("enum", new JSONArray().put("glb").put("stl").put("obj").put("step").put("3mf").put("svg"))
                                .put("description", "File format")))));

        arr.put(new JSONObject()
                .put("name", "sculta_render")
                .put("description", "Render a PNG studio preview of the current model and save it on the phone. Returns the saved path.")
                .put("inputSchema", new JSONObject().put("type", "object")
                        .put("properties", new JSONObject()
                                .put("view", new JSONObject().put("type", "string")
                                        .put("enum", new JSONArray().put("iso").put("front").put("top").put("right").put("quad")))
                                .put("size", new JSONObject().put("type", "integer").put("description", "pixels, 256-1600")))));

        return arr;
    }

    /* ---------------- HTTP plumbing ---------------- */

    private static byte[] readHead(InputStream in) throws IOException {
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        int b;
        int matched = 0;
        while ((b = in.read()) != -1) {
            buf.write(b);
            if ((b == '\r' || b == '\n')) {
                matched = (b == '\n' && matched == 3) ? 4 : matched + 1;
            } else {
                matched = 0;
            }
            if (matched >= 4) break;
            if (buf.size() > 65536) break;
        }
        if (buf.size() == 0) return null;
        return buf.toByteArray();
    }

    private static byte[] readBody(InputStream in, int length) throws IOException {
        if (length <= 0) return new byte[0];
        byte[] body = new byte[length];
        int read = 0;
        while (read < length) {
            int r = in.read(body, read, length - read);
            if (r < 0) break;
            read += r;
        }
        return body;
    }

    private static void respond(OutputStream out, int code, String status, String contentType, byte[] body) throws IOException {
        StringBuilder sb = new StringBuilder();
        sb.append("HTTP/1.1 ").append(code).append(' ').append(status).append("\r\n");
        sb.append("Content-Type: ").append(contentType).append("\r\n");
        sb.append("Content-Length: ").append(body.length).append("\r\n");
        sb.append("Access-Control-Allow-Origin: *\r\n");
        sb.append("Access-Control-Allow-Headers: authorization, content-type, x-sculta-token\r\n");
        sb.append("Access-Control-Allow-Methods: POST, GET, OPTIONS\r\n");
        sb.append("Connection: close\r\n\r\n");
        out.write(sb.toString().getBytes(StandardCharsets.UTF_8));
        out.write(body);
        out.flush();
    }
}
