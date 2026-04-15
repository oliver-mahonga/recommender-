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

# Initialize collaborative filtering engine
cf_engine = CollaborativeFilteringEngine(clean_df)

# Calculate metrics
metrics = ModelEvaluator.calculate_metrics(clean_df)
overview = cf_engine.get_overview_stats()

@app.get("/")
def root():
    return {"message": "Collaborative Filtering Recommendation API Running"}

@app.get("/users")
def get_users():
    """Return all users including a special 'new user' entry (ID: 0)"""
    all_users = [0] + cf_engine.get_all_users()  # 0 represents new user
    return {"users": all_users}

@app.get("/overview")
def get_overview():
    return overview

@app.get("/stats")
def get_stats():
    return metrics

@app.get("/student/{user_id}")
def get_student_stats(user_id: int):
    """Get student statistics (supports new user with ID: 0)"""
    return cf_engine.get_user_stats(user_id)

@app.get("/recommend/user/{user_id}")
def recommend_user_based(user_id: int):
    """Get user-based recommendations (supports new user)"""
    return {"recommendations": cf_engine.get_user_based_recommendations(user_id)}

@app.get("/recommend/item/{user_id}")
def recommend_item_based(user_id: int):
    """Get item-based recommendations (supports new user)"""
    return {"recommendations": cf_engine.get_item_based_recommendations(user_id)}

@app.get("/recommend/combined/{user_id}")
def recommend_combined(user_id: int):
    """Get combined recommendations (supports new user)"""
    return {"recommendations": cf_engine.get_combined_recommendations(user_id)}