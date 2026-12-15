import os
import sys
import webview

def get_resource_path(rel_path):
    base = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base, rel_path)

if __name__ == "__main__":
    html_file = get_resource_path("index.html")
    url = "file:///" + html_file.replace("\\", "/")
    storage_dir = os.path.join(os.getenv("APPDATA", os.path.expanduser("~")), "StudyDeskApp")
    os.makedirs(storage_dir, exist_ok=True)
    window = webview.create_window(
        "StudyDesk — Pharmacy Marathon",
        url=url,
        width=1120,
        height=820,
        min_size=(400, 650),
        resizable=True,
    )
    webview.start(private_mode=False, storage_path=storage_dir)
