import pandas as pd
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

class CollaborativeFilteringEngine:
    def __init__(self, df: pd.DataFrame):
        self.df = df.copy()
        
        # Create ID mapping (original -> sequential starting from 1)
        unique_users = sorted(self.df['UserId'].unique())
        self.user_id_map = {old_id: new_id for new_id, old_id in enumerate(unique_users, start=1)}
        self.reverse_user_id_map = {new_id: old_id for old_id, new_id in self.user_id_map.items()}
        
        # Remap user IDs in dataframe
        self.df['UserId'] = self.df['UserId'].map(self.user_id_map)

        # User-Item Matrix
        self.matrix = self.df.pivot_table(
            index='UserId',
            columns='CourseId',
            values='Label'
        )

        self.filled_matrix = self.matrix.fillna(0)

        # Similarity Matrices
        self.user_similarity = pd.DataFrame(
            cosine_similarity(self.filled_matrix),
            index=self.filled_matrix.index,
            columns=self.filled_matrix.index
        )

        self.item_similarity = pd.DataFrame(
            cosine_similarity(self.filled_matrix.T),
            index=self.filled_matrix.columns,
            columns=self.filled_matrix.columns
        )

        self.course_meta = self._build_course_meta()
        
        # Calculate popular courses for new users
        self.popular_courses = self._get_popular_courses()

    def _build_course_meta(self):
        job_map = {
            "python": "Data Scientist",
            "data": "Machine Learning Engineer",
            "ml": "AI Engineer",
            "ai": "AI Engineer",
            "blockchain": "Blockchain Developer",
            "crypto": "Crypto Analyst",
            "trading": "Quantitative Analyst",
            "finance": "Financial Analyst",
            "web": "Frontend Developer",
            "react": "Frontend Developer",
            "next": "Full Stack Developer",
            "node": "Backend Developer",
            "backend": "Backend Developer",
            "sql": "Data Analyst",
            "database": "Database Administrator",
            "cloud": "Cloud Engineer",
            "devops": "DevOps Engineer",
            "cyber": "Cybersecurity Analyst",
            "security": "Cybersecurity Analyst",
            "marketing": "Digital Marketing Specialist",
            "design": "UI/UX Designer"
        }

        category_map = {
            "python": "Software Development",
            "data": "Data Science",
            "ml": "Artificial Intelligence",
            "ai": "Artificial Intelligence",
            "blockchain": "Blockchain",
            "crypto": "Blockchain",
            "trading": "Financial Trading",
            "finance": "Financial Trading",
            "web": "Software Development",
            "react": "Software Development",
            "next": "Software Development",
            "node": "Software Development",
            "backend": "Software Development",
            "sql": "Data Science",
            "database": "Data Science",
            "cloud": "Cloud Computing",
            "devops": "Cloud Computing",
            "cyber": "Cybersecurity",
            "security": "Cybersecurity",
            "marketing": "Digital Marketing",
            "design": "Design"
        }

        meta = {}
        for course in self.filled_matrix.columns:
            course_lower = course.lower()
            job = "Tech Professional"
            category = "Professional Skills"

            for key, value in job_map.items():
                if key in course_lower:
                    job = value
                    break

            for key, value in category_map.items():
                if key in course_lower:
                    category = value
                    break

            meta[course] = {
                "job_role": job,
                "category": category
            }
        return meta
    
    def _get_popular_courses(self, n: int = 20):
        """Get most popular courses based on average rating and number of ratings"""
        course_stats = self.df.groupby('CourseId').agg({
            'Label': ['mean', 'count']
        }).reset_index()
        course_stats.columns = ['CourseId', 'avg_rating', 'num_ratings']
        
        # Weight by both rating and popularity
        course_stats['score'] = course_stats['avg_rating'] * np.log1p(course_stats['num_ratings'])
        popular = course_stats.nlargest(n, 'score')
        
        return popular['CourseId'].tolist()

    def get_all_users(self):
        """Return all user IDs (sequential from 1)"""
        return sorted(self.filled_matrix.index.tolist())

    def get_overview_stats(self):
        num_users = self.filled_matrix.shape[0]
        num_courses = self.filled_matrix.shape[1]
        num_ratings = int((~self.matrix.isna()).sum().sum())
        sparsity = 1 - (num_ratings / (num_users * num_courses))

        avg_rating = round(self.df['Label'].mean(), 2)

        return {
            "students": num_users,
            "courses": num_courses,
            "ratings": num_ratings,
            "sparsity": round(sparsity * 100, 2),
            "avg_rating": avg_rating
        }

    def get_user_stats(self, user_id: int):
        """Get stats for existing or new user"""
        # Handle new user (user_id = 0)
        if user_id == 0:
            return {
                "avg_rating": 0,
                "courses_completed": 0,
                "top_category": "None",
                "peer_match": "0%",
                "is_new": True
            }
        
        if user_id not in self.filled_matrix.index:
            return None

        user_ratings = self.matrix.loc[user_id]
        rated = user_ratings.dropna()

        if len(rated) == 0:
            return {
                "avg_rating": 0,
                "courses_completed": 0,
                "top_category": "None",
                "peer_match": "0%",
                "is_new": False
            }

        avg_rating = round(rated.mean(), 2)
        courses_completed = int(len(rated))

        # top category
        categories = []
        for course in rated.index:
            categories.append(self.course_meta.get(course, {}).get("category", "Professional Skills"))

        top_category = pd.Series(categories).value_counts().idxmax() if categories else "Professional Skills"

        peer_match = self.user_similarity.loc[user_id].sort_values(ascending=False).iloc[1:6].mean()
        peer_match = f"{round(peer_match * 100, 1)}%"

        return {
            "avg_rating": avg_rating,
            "courses_completed": courses_completed,
            "top_category": top_category,
            "peer_match": peer_match,
            "is_new": False
        }

    def _normalize_to_5(self, series: pd.Series):
        if series.empty:
            return series

        min_val = series.min()
        max_val = series.max()

        if max_val == min_val:
            return pd.Series(np.full(len(series), 4.0), index=series.index)

        normalized = 1 + 4 * ((series - min_val) / (max_val - min_val))
        return normalized.clip(1, 5)

    def _confidence_from_scores(self, scores: pd.Series):
        if scores.empty:
            return pd.Series(dtype=float)

        min_val = scores.min()
        max_val = scores.max()

        if max_val == min_val:
            return pd.Series(np.full(len(scores), 75.0), index=scores.index)

        confidence = 40 + 60 * ((scores - min_val) / (max_val - min_val))
        return confidence.clip(40, 99)

    def get_new_user_recommendations(self, n: int = 6):
        """Recommend popular courses for new users (cold start)"""
        results = []
        
        for course in self.popular_courses[:n]:
            # Calculate average rating for this course
            course_ratings = self.df[self.df['CourseId'] == course]['Label']
            avg_rating = round(course_ratings.mean(), 2)
            num_ratings = len(course_ratings)
            
            # Higher confidence for courses with more ratings
            confidence = min(50 + (num_ratings / 10), 85)
            
            results.append({
                "course": course,
                "predicted_rating": avg_rating,
                "confidence": round(confidence, 1),
                "job_role": self.course_meta.get(course, {}).get("job_role", "Tech Professional"),
                "category": self.course_meta.get(course, {}).get("category", "Professional Skills"),
                "model": "Popular (New User)"
            })
        
        return results

    def get_user_based_recommendations(self, user_id: int, n: int = 6):
        # Handle new user
        if user_id == 0:
            return self.get_new_user_recommendations(n)
            
        if user_id not in self.filled_matrix.index:
            return []

        similarities = self.user_similarity.loc[user_id].drop(user_id)
        top_neighbors = similarities.sort_values(ascending=False).head(20)

        if top_neighbors.empty:
            return []

        neighbor_ratings = self.filled_matrix.loc[top_neighbors.index]
        weighted_scores = neighbor_ratings.T.dot(top_neighbors) / (top_neighbors.sum() + 1e-8)

        user_seen = self.matrix.loc[user_id].dropna().index
        unseen_scores = weighted_scores.drop(labels=user_seen, errors='ignore')

        if unseen_scores.empty:
            return []

        predicted_ratings = self._normalize_to_5(unseen_scores)
        confidence_scores = self._confidence_from_scores(unseen_scores)

        top_recs = predicted_ratings.sort_values(ascending=False).head(n)

        results = []
        for course in top_recs.index:
            results.append({
                "course": course,
                "predicted_rating": round(float(predicted_ratings[course]), 2),
                "confidence": round(float(confidence_scores[course]), 1),
                "job_role": self.course_meta.get(course, {}).get("job_role", "Tech Professional"),
                "category": self.course_meta.get(course, {}).get("category", "Professional Skills"),
                "model": "User-Based CF"
            })

        return results

    def get_item_based_recommendations(self, user_id: int, n: int = 6):
        # Handle new user
        if user_id == 0:
            return self.get_new_user_recommendations(n)
            
        if user_id not in self.filled_matrix.index:
            return []

        user_vector = self.matrix.loc[user_id]
        rated_courses = user_vector.dropna()

        if rated_courses.empty:
            return []

        item_scores = pd.Series(0.0, index=self.filled_matrix.columns)

        for course, rating in rated_courses.items():
            similar_items = self.item_similarity[course]
            item_scores += similar_items * rating

        seen_courses = rated_courses.index
        item_scores = item_scores.drop(labels=seen_courses, errors='ignore')

        if item_scores.empty:
            return []

        # Normalize instead of raw 100+ values
        predicted_ratings = self._normalize_to_5(item_scores)
        confidence_scores = self._confidence_from_scores(item_scores)

        top_recs = predicted_ratings.sort_values(ascending=False).head(n)

        results = []
        for course in top_recs.index:
            results.append({
                "course": course,
                "predicted_rating": round(float(predicted_ratings[course]), 2),
                "confidence": round(float(confidence_scores[course]), 1),
                "job_role": self.course_meta.get(course, {}).get("job_role", "Tech Professional"),
                "category": self.course_meta.get(course, {}).get("category", "Professional Skills"),
                "model": "Item-Based CF"
            })

        return results

    def get_combined_recommendations(self, user_id: int, n: int = 6):
        # Handle new user
        if user_id == 0:
            return self.get_new_user_recommendations(n)
            
        user_recs = self.get_user_based_recommendations(user_id, n=20)
        item_recs = self.get_item_based_recommendations(user_id, n=20)

        combined = {}

        for rec in user_recs:
            combined[rec["course"]] = {
                "course": rec["course"],
                "predicted_rating": rec["predicted_rating"] * 0.5,
                "confidence": rec["confidence"] * 0.5,
                "job_role": rec["job_role"],
                "category": rec["category"]
            }

        for rec in item_recs:
            if rec["course"] in combined:
                combined[rec["course"]]["predicted_rating"] += rec["predicted_rating"] * 0.5
                combined[rec["course"]]["confidence"] += rec["confidence"] * 0.5
            else:
                combined[rec["course"]] = {
                    "course": rec["course"],
                    "predicted_rating": rec["predicted_rating"] * 0.5,
                    "confidence": rec["confidence"] * 0.5,
                    "job_role": rec["job_role"],
                    "category": rec["category"]
                }

        final = list(combined.values())
        final = sorted(final, key=lambda x: (x["predicted_rating"], x["confidence"]), reverse=True)[:n]

        for rec in final:
            rec["predicted_rating"] = round(rec["predicted_rating"], 2)
            rec["confidence"] = round(rec["confidence"], 1)
            rec["model"] = "Combined CF"

        return final