import importlib
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'backend' / 'lambdas' / 'data-ingestion'))

mod = importlib.import_module('usgs_ingestor')

res = mod.handler({}, None)
print(res)
