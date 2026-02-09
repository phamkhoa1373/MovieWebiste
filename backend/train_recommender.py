import numpy as np
import pickle
from sklearn.preprocessing import LabelEncoder
from sklearn.decomposition import TruncatedSVD
from Supabase import supabase

# 1. Lấy dữ liệu trực tiếp từ view
res = (
    supabase.table("v_user_movie_features")
    .select("user_id, movie_id, interaction_score")
    .execute()
)

data = res.data or []
if not data:
    raise Exception("No interaction data for training")

# 2. Chuẩn bị dataset
user_ids = [r["user_id"] for r in data]
movie_ids = [r["movie_id"] for r in data]
scores = [r["interaction_score"] for r in data]

user_enc = LabelEncoder()
movie_enc = LabelEncoder()

u = user_enc.fit_transform(user_ids)
m = movie_enc.fit_transform(movie_ids)

num_users = len(set(u))
num_movies = len(set(m))

matrix = np.zeros((num_users, num_movies))

for i in range(len(scores)):
    matrix[u[i], m[i]] = scores[i]

# 3. Train Matrix Factorization
n_components = min(20, num_users - 1, num_movies - 1)

svd = TruncatedSVD(
    n_components=n_components,
    random_state=42
)

user_latent = svd.fit_transform(matrix)
movie_latent = svd.components_.T

# 4. Lưu model
model = {
    "user_latent": user_latent,
    "movie_latent": movie_latent,
    "user_enc": user_enc,
    "movie_enc": movie_enc
}

with open("ml/recommender.pkl", "wb") as f:
    pickle.dump(model, f)

print("AI recommender trained from Supabase")
