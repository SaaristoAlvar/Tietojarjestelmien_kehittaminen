import json
from threading import Lock
from urllib.error import URLError
from urllib.request import urlopen

from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__, static_folder="../frontend", static_url_path="")
MPS_SOURCE_URL = "https://users.metropolia.fi/~peterh/mps.json"

# Load the remote list on the first API request, then serve all lookups from
# this process's memory until the backend restarts.
_mps_cache = None
_mps_cache_lock = Lock()

CONSTITUENCY_ALIASES = {
    "helsinki": "Helsinki",
    "helsingin-vaalipiiri": "Helsinki",
    "uusimaa": "Uusimaa",
    "uudenmaan-vaalipiiri": "Uusimaa",
    "varsinais-suomi": "Varsinais-Suomi",
    "varsinais-suomen-vaalipiiri": "Varsinais-Suomi",
    "pirkanmaa": "Pirkanmaa",
    "pirkanmaan-vaalipiiri": "Pirkanmaa",
    "oulu": "Oulu",
    "oulun-vaalipiiri": "Oulu",
    "lappi": "Lappi",
    "lapin-vaalipiiri": "Lappi",
    "ahvenanmaa": "Ahvenanmaa",
    "ahvenanmaan-vaalipiiri": "Ahvenanmaa",
    "ahvenanmaan-maakunnan-vaalipiiri": "Ahvenanmaa",
    "hame": "Häme",
    "haeme": "Häme",
    "kaakkois-suomi": "Kaakkois-Suomi",
    "keski-suomi": "Keski-Suomi",
    "satakunta": "Satakunta",
    "savo-karjala": "Savo-Karjala",
    "vaasa": "Vaasa",
}


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, OPTIONS"
    return response


@app.route('/', methods=['GET'])
def index():
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/test', methods=['GET'])
def test_api():
    return jsonify({"message": "Hello, World! We have a flask API running."})


def fetch_mps():
    with urlopen(MPS_SOURCE_URL, timeout=10) as response:
        data = json.load(response)

    if not isinstance(data, list) or not all(isinstance(member, dict) for member in data):
        raise ValueError("The MP source returned an invalid data format")

    return data


def get_cached_mps():
    global _mps_cache

    if _mps_cache is None:
        # Keep the check inside the lock too, so concurrent first requests do
        # not trigger multiple downloads.
        with _mps_cache_lock:
            if _mps_cache is None:
                _mps_cache = fetch_mps()

    return _mps_cache


def source_error():
    return jsonify({"error": "Could not fetch MP data from the source"}), 502


def constituency_name(value):
    if not value:
        return None

    key = value.strip().lower().replace("_", "-")
    return CONSTITUENCY_ALIASES.get(key, value.strip())


def filter_by_constituency(members, value):
    target = constituency_name(value)
    if target is None or value == "all":
        return members

    return [
        member for member in members
        if str(member.get("constituency", "")).lower()
           == str(target).lower()
           or str(member.get("viimeisinVaalipiiri", "")).lower()
           == str(target).lower()
    ]


@app.route('/api/mps', methods=['GET'])
def list_mps():
    try:
        members = get_cached_mps()
    except (OSError, URLError, TimeoutError, ValueError):
        return source_error()

    constituency = request.args.get("constituency")
    if constituency:
        members = filter_by_constituency(members, constituency)

    return jsonify({
        "members": members,
        "source": MPS_SOURCE_URL,
        "updatedAt": None,
    })


@app.route('/api/mps/constituency/<path:constituency>', methods=['GET'])
def list_mps_by_constituency(constituency):
    try:
        members = get_cached_mps()
    except (OSError, URLError, TimeoutError, ValueError):
        return source_error()

    return jsonify(filter_by_constituency(members, constituency))


@app.route('/api/mps/<int:person_number>', methods=['GET'])
def get_mp(person_number):
    try:
        members = get_cached_mps()
    except (OSError, URLError, TimeoutError, ValueError):
        return source_error()

    member = next(
        (member for member in members if member.get("personNumber") == person_number),
        None,
    )
    if member is None:
        return jsonify({"error": "MP not found"}), 404

    return jsonify(member)


if __name__ == '__main__':
    app.run(debug=True, port=5000)
