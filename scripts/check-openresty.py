import argparse
from contextlib import contextmanager
from http.client import HTTPConnection
from pathlib import Path
import socket
import subprocess
from tempfile import TemporaryDirectory
from time import monotonic, sleep
from urllib.parse import quote, unquote, urlsplit


@contextmanager
def serve(root, nginx, mime_types):
    with TemporaryDirectory(prefix="blog-nginx-") as directory:
        with socket.socket() as listener:
            listener.bind(("127.0.0.1", 0))
            port = listener.getsockname()[1]
        config = Path(directory) / "nginx.conf"
        config.write_text(
            f'''
error_log stderr;
pid nginx.pid;
events {{}}
http {{
    include "{mime_types}";
    access_log off;
    client_body_temp_path client_body;
    proxy_temp_path proxy;
    fastcgi_temp_path fastcgi;
    uwsgi_temp_path uwsgi;
    scgi_temp_path scgi;
    server {{
        listen 127.0.0.1:{port};
        root "{root / 'dist'}";
        include "{root / 'deploy/openresty/agentic.conf'}";
    }}
}}
''',
            encoding="utf-8",
        )
        command = [nginx, "-p", directory + "/", "-c", str(config)]
        subprocess.run([*command, "-t"], check=True)
        process = subprocess.Popen([*command, "-g", "daemon off;"])
        try:
            deadline = monotonic() + 5
            while True:
                try:
                    with socket.create_connection(("127.0.0.1", port), timeout=1):
                        break
                except OSError:
                    if process.poll() is not None or monotonic() > deadline:
                        raise RuntimeError("nginx did not start")
                    sleep(0.05)
            yield port
        finally:
            if process.poll() is None:
                process.terminate()
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait()


def request(port, path, accept="text/html"):
    connection = HTTPConnection("127.0.0.1", port, timeout=5)
    try:
        connection.request("GET", path, headers={"Accept": accept})
        response = connection.getresponse()
        headers = {key.lower(): value for key, value in response.getheaders()}
        return response.status, headers, response.read()
    finally:
        connection.close()


def check(root, port):
    dist = root / "dist"
    for path, file in [
        ("/", "llms.txt"),
        ("/posts/astro-llms-txt", "posts/astro-llms-txt.md"),
        (quote("/columns/linux/基础操作指令"), "columns/linux/基础操作指令.md"),
    ]:
        status, headers, body = request(port, path, "text/markdown")
        assert status == 200, (path, status)
        assert headers["content-type"].lower() == "text/markdown; charset=utf-8", headers
        assert headers["vary"].lower() == "accept, accept-encoding", headers
        assert body == (dist / file).read_bytes(), path

    for suffix in ("", "/"):
        status, headers, _ = request(port, quote("/posts/三道前端题") + suffix)
        assert status == 308, status
        assert unquote(urlsplit(headers["location"]).path) == "/posts/722", headers

    for suffix, query in (
        ("", "ref=feed"),
        ("/", "tag=%E4%B8%AD&tag=%2f%3F&empty=&q=a%2Bb+c"),
    ):
        status, headers, _ = request(
            port, quote("/posts/三道前端题") + suffix + "?" + query, "text/markdown"
        )
        location = urlsplit(headers["location"])
        assert status == 308, status
        assert location.path == "/posts/722" and location.query == query, headers

    status, headers, body = request(port, "/posts/astro-llms-txt/")
    assert status == 200, status
    assert headers["content-type"].startswith("text/html"), headers
    assert headers["vary"].lower() == "accept, accept-encoding", headers
    assert body == (dist / "posts/astro-llms-txt/index.html").read_bytes()

    status, _, body = request(port, "/__missing-page__")
    assert status == 404, status
    assert body == (dist / "404.html").read_bytes()
    assert (dist / "og-default.png").stat().st_size > 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--nginx", default="nginx")
    parser.add_argument("--mime-types", default="/etc/nginx/mime.types")
    arguments = parser.parse_args()
    project = Path(__file__).resolve().parents[1]
    with serve(project, arguments.nginx, arguments.mime_types) as server_port:
        check(project, server_port)
    print("OpenResty configuration: HTTP contract verified with nginx.")
