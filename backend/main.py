from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from cleaner import DataEngine
from models import CollaborativeFilteringEngine
from evaluator import ModelEvaluator

app = FastAPI(title="Collaborative Filtering Recommendation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Loading dataset and training collaborative filtering models...")

data_engine = DataEngine("data/reviews_by_course.csv")
clean_df = data_engine.process()

cf_engine = CollaborativeFilteringEngine(clean_df)
metrics = ModelEvaluator.calculate_metrics(clean_df)
overview = cf_engine.get_overview_stats()

@app.get("/")
def root():
    return {"message": "Collaborative Filtering Recommendation API Running"}

@app.get("/users")
def get_users():
    return {"users": cf_engine.get_all_users()[:80]}

@app.get("/overview")
def get_overview():
    return overview

@app.get("/stats")
def get_stats():
    return metrics

@app.get("/student/{user_id}")
def get_student_stats(user_id: int):
    return cf_engine.get_user_stats(user_id)

@app.get("/recommend/user/{user_id}")
def recommend_user_based(user_id: int):
    return {"recommendations": cf_engine.get_user_based_recommendations(user_id)}

@app.get("/recommend/item/{user_id}")
def recommend_item_based(user_id: int):
    return {"recommendations": cf_engine.get_item_based_recommendations(user_id)}

@app.get("/recommend/combined/{user_id}")
def recommend_combined(user_id: int):
    return {"recommendations": cf_engine.get_combined_recommendations(user_id)}