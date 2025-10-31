# ML Inference Lambda (Stub)

Loads an ONNX model if present and returns a relevance score. Defaults to a safe fallback if model is missing.

## Configure
- `MODEL_PATH`: absolute path to model file packaged with the Lambda (e.g., `/opt/models/model.onnx`)

## Notes
Use Lambda container images for large ML deps and enable caching by loading the model in the module global scope.
