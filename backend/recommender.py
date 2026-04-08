import pandas as pd
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

class RecommenderEngine:
    def __init__(self, df):
        self.df = df.copy()

        self.matrix = self.df.pivot_table(
            index='UserId',
            columns='CourseId',
            values='Label'
        ).fillna(0)

        self.user_similarity = cosine_similarity(self.matrix)
        self.user_sim_df = pd.DataFrame(
            self.user_similarity,
            index=self.matrix.index,
            columns=self.matrix.index
        )

        self.item_similarity = cosine_similarity(self.matrix.T)
        self.item_sim_df = pd.DataFrame(
            self.item_similarity,
            index=self.matrix.columns,
            columns=self.matrix.columns
        )

        self.career_map = {
            "python": "Data Analyst / Data Scientist",
            "data-science": "Machine Learning Engineer",
            "machine-learning": "AI Engineer",
            "sql": "Database Analyst",
            "web-development": "Frontend / Full Stack Developer",
            "javascript": "Frontend Developer",
            "react": "Frontend Engineer",
            "nodejs": "Backend Developer",
            "cybersecurity": "Cybersecurity Analyst",
            "blockchain": "Smart Contract Developer",
            "crypto": "Blockchain Researcher",
            "trading": "Financial Market Analyst",
            "forex": "Forex Trader / Quant Analyst",
            "marketing": "Digital Marketing Specialist",
            "ui-ux": "UI/UX Designer",
        }

    def get_all_users(self, limit=100):
        return self.matrix.index.tolist()[:limit]

    def get_dataset_overview(self):
        total_users = self.df['UserId'].nunique()
        total_courses = self.df['CourseId'].nunique()
        total_interactions = len(self.df)

        total_possible = total_users * total_courses
        sparsity = 1 - (total_interactions / total_possible) if total_possible > 0 else 0

        return {
            "total_users": total_users,
            "total_courses": total_courses,
            "total_interactions": total_interactions,
            "sparsity": round(sparsity * 100, 2)
        }

    def get_course_distribution(self, top_n=12):
        counts = self.df['CourseId'].value_counts().head(top_n)
        return [{"course": k, "count": int(v)} for k, v in counts.items()]

    def get_user_stats(self, user_id):
        if user_id not in self.matrix.index:
            return {
                "avg_rating": 0,
                "courses_completed": 0,
                "match_confidence": "0%",
                "top_interest": "N/A"
            }

        user_ratings = self.matrix.loc[user_id]
        rated = user_ratings[user_ratings > 0]

        avg_rating = rated.mean() if len(rated) > 0 else 0
        courses_count = len(rated)

        similar_users = self.user_sim_df[user_id].sort_values(ascending=False).iloc[1:6]
        confidence = similar_users.mean() * 100 if len(similar_users) > 0 else 0

        top_interest = rated.sort_values(ascending=False).index[0] if len(rated) > 0 else "N/A"

        return {
            "avg_rating": round(float(avg_rating), 2),
            "courses_completed": int(courses_count),
            "match_confidence": f"{round(float(confidence), 1)}%",
            "top_interest": top_interest.replace("-", " ").title()
        }

    def get_user_based_recommendations(self, user_id, n=6):
        if user_id not in self.matrix.index:
            return []

        similar_users = self.user_sim_df[user_id].sort_values(ascending=False).iloc[1:11]
        neighbors = similar_users.index
        weights = similar_users.values

        neighbor_ratings = self.matrix.loc[neighbors]
        weighted_scores = neighbor_ratings.T.dot(weights) / (weights.sum() + 1e-9)

        user_seen = self.matrix.loc[user_id]
        recs = weighted_scores[user_seen == 0].sort_values(ascending=False).head(n)

        return self._format_recommendations(recs, model_type="User-Based")

    def get_item_based_recommendations(self, user_id, n=6):
        if user_id not in self.matrix.index:
            return []

        user_ratings = self.matrix.loc[user_id]
        rated_items = user_ratings[user_ratings > 0]

        scores = pd.Series(dtype=float)

        for course_id, rating in rated_items.items():
            similar_items = self.item_sim_df[course_id]
            weighted = similar_items * rating
            scores = scores.add(weighted, fill_value=0)

        scores = scores.drop(labels=rated_items.index, errors='ignore')
        scores = scores.sort_values(ascending=False).head(n)

        return self._format_recommendations(scores, model_type="Item-Based")

    def _normalize_scores(self, series):
        if len(series) == 0:
            return series
        min_val = series.min()
        max_val = series.max()
        if max_val - min_val == 0:
            return pd.Series([85.0] * len(series), index=series.index)
        return ((series - min_val) / (max_val - min_val)) * 100

    def _format_recommendations(self, recs, model_type="CF"):
        normalized = self._normalize_scores(recs)

        result = []
        for course_id in recs.index:
            result.append({
                "course": course_id,
                "raw_score": round(float(recs[course_id]), 3),
                "score": round(float(normalized[course_id]), 1),
                "job_role": self._map_career(course_id),
                "model": model_type
            })
        return result

    def _map_career(self, course_id):
        cid = str(course_id).lower()
        for key, role in self.career_map.items():
            if key in cid:
                return role
        return "Specialized Technical Professional"