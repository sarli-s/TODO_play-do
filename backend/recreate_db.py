import sys
sys.path.insert(0, '.')
from app.database import engine, Base
import app.models
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)
print('DB recreated OK')
