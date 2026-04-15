import pandas as pd
import numpy as np
import re

class DataEngine:
    def __init__(self, path: str):
        self.path = path

    def process(self):
        df = pd.read_csv(self.path)

        # Keep only needed columns
        required_cols = ['CourseId', 'Label']
        for col in required_cols:
            if col not in df.columns:
                raise ValueError(f"Missing required column: {col}")

        # Clean CourseId
        df['CourseId'] = df['CourseId'].astype(str).apply(
            lambda x: re.sub(r'[^a-zA-Z0-9\-_]', '', x.strip().lower())
        )

        # Clean labels
        df['Label'] = pd.to_numeric(df['Label'], errors='coerce')
        df = df.dropna(subset=['CourseId', 'Label'])
        df = df[(df['Label'] >= 1) & (df['Label'] <= 5)]

        # Create realistic synthetic UserIds ONLY if not present
        # This is because your dataset does not have real user IDs
        if 'UserId' not in df.columns:
            np.random.seed(42)
            n_users = 250
            df['UserId'] = np.random.randint(1001, 1001 + n_users, size=len(df))

        # Remove duplicate ratings per user-course pair
        df = df.drop_duplicates(subset=['UserId', 'CourseId'], keep='last')

        # Keep only students with at least 3 ratings3
        user_counts = df['UserId'].value_counts()
        valid_users = user_counts[user_counts >= 3].index
        df = df[df['UserId'].isin(valid_users)].copy()

        return df[['UserId', 'CourseId', 'Label']]