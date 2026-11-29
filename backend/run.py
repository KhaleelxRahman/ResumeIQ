import os

from app import create_app

app = create_app()

if __name__ == "__main__":
    cfg = app.config["APP_CONFIG"]
    host = os.getenv("HOST", "127.0.0.1")
    debug_override = os.getenv("FLASK_DEBUG", "")
    is_loopback = host.strip() in {"127.0.0.1", "localhost"}
    debug_enabled = (
        debug_override.strip().lower() in {"1", "true", "yes", "on"}
        and cfg.APP_ENV.strip().lower() == "development"
        and is_loopback
    )
    app.run(
        host=host,
        port=int(os.getenv("FLASK_PORT", os.getenv("PORT", "5000"))),
        debug=debug_enabled,
    )
