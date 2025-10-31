import os
import threading
import onnxruntime as ort

_session = None
_lock = threading.Lock()


def get_session() -> ort.InferenceSession | None:
    global _session
    if _session is None:
        with _lock:
            if _session is None:
                model_path = os.getenv('MODEL_PATH')
                if not model_path or not os.path.exists(model_path):
                    return None
                _session = ort.InferenceSession(model_path, providers=['CPUExecutionProvider'])
    return _session
