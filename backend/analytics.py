class AnalyticsEngine:
    @staticmethod
    def model_comparison(metrics):
        user_rmse = metrics["user_based"]["rmse"]
        item_rmse = metrics["item_based"]["rmse"]

        better_model = "User-Based Collaborative Filtering" if user_rmse < item_rmse else "Item-Based Collaborative Filtering"

        return {
            "better_model": better_model,
            "summary": (
                f"{better_model} achieved stronger predictive performance based on RMSE comparison. "
                f"This suggests it captured learner-course interaction patterns more effectively "
                f"for the available dataset."
            )
        }