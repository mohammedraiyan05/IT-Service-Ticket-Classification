# IT Service Ticket Classification

An end-to-end NLP classification project and interactive web predictor for categorizing IT service desk tickets into 8 operational topic groups based on ticket text (`Document`).

## Project Files

| File | Description |
| --- | --- |
| `all_tickets_processed_improved_v3.csv` | Preprocessed dataset containing **47,837** IT service tickets (`Document`, `Topic_group`). |
| `IT_Service_Ticket_Classification_Dataset.ipynb` | Training and evaluation notebook (EDA, text cleaning, TF-IDF vectorization, Logistic Regression, Multinomial Naive Bayes, and SVC). |
| `it_service_ticket_classification_dataset.pkl` | Trained `LogisticRegression(max_iter=1000)` model exported via `joblib`. |
| `index.html` | Web interface built with HTML and Tailwind CSS for predicting ticket categories. |
| `styles.css` | Custom styling and subtle animations complementing Tailwind CSS. |
| `app.js` | Client-side preprocessing, tokenization, softmax confidence scoring, and UI interaction logic. |
| `model_data.js` | Lightweight Multinomial Naive Bayes weights (2,500 unigram/bigram features) trained directly on `all_tickets_processed_improved_v3.csv`. |

## Dataset Overview

- **Total Records:** 47,837 tickets
- **Columns:** `Document` (ticket text), `Topic_group` (target label)
- **Data Quality:** 0 missing values, 0 duplicate rows

### Class Distribution

| Topic Group | Ticket Count |
| --- | ---: |
| `Hardware` | 13,617 |
| `HR Support` | 10,915 |
| `Access` | 7,125 |
| `Miscellaneous` | 7,060 |
| `Storage` | 2,777 |
| `Purchase` | 2,464 |
| `Internal Project` | 2,119 |
| `Administrative rights` | 1,760 |

## Notebook Pipeline & Results

In `IT_Service_Ticket_Classification_Dataset.ipynb`, the data is processed and modeled as follows:

1. **Text Normalization:** Lowercasing and removing URLs (`http\S+|www\.\S+`), mentions (`@\w+`), and non-alphabetic characters (`[^a-zA-Z\s]`).
2. **Train/Test Split:** 80% training / 20% testing (`random_state=42`, 9,568 test samples).
3. **Feature Extraction:** `TfidfVectorizer(stop_words="english", ngram_range=(1, 2))`.
4. **Model Evaluation:**
   - **Logistic Regression (`max_iter=1000`):** **84.71%** test accuracy (0.85 weighted F1).
   - **Multinomial Naive Bayes:** **68.65%** test accuracy (0.67 weighted F1).
   - **Support Vector Classifier (`SVC(kernel='rbf')`):** **68.65%** test accuracy (0.67 weighted F1).

### Classification Report

#### Logistic Regression (`Accuracy: 0.8471`)
![Logistic Regression Classification Report](images/logistic_regression_report.png)

#### Naive Bayes (`Accuracy: 0.6865`)
![Naive Bayes Classification Report](images/naive_bayes_report.png)

#### Support Vector Classifier (`Accuracy: 0.6865`)
![Support Vector Classifier Classification Report](images/svc_report.png)

## Web Predictor (`index.html`)

Because `it_service_ticket_classification_dataset.pkl` stores the trained `LogisticRegression` estimator without a serialized `TfidfVectorizer` or `LabelEncoder`, the web app runs a self-contained **Multinomial Naive Bayes** classifier (`model_data.js`) trained on an 80/20 split of `all_tickets_processed_improved_v3.csv` using the top 2,500 unigram and bigram features (**74.60%** test accuracy).

### Features

- **Zero-backend execution:** Open `index.html` directly in any modern browser—no Python server or build step required.
- **Clean light-mode UI:** Focused interface with **Ticket Document Text** input and **Predicted Topic Group** output.

### Setup

#### 1. Web Predictor (No Backend Required)
1. Clone or download this repository to your local machine.
2. Ensure `index.html`, `styles.css`, `app.js`, and `model_data.js` are in the same folder.
3. Double-click `index.html` (or open it in any modern web browser such as Chrome, Edge, or Firefox).

#### 2. Notebook (Optional – Retraining / Exploration)
If you want to run `IT_Service_Ticket_Classification_Dataset.ipynb` locally or in Google Colab:
```bash
pip install numpy pandas seaborn matplotlib scikit-learn joblib
```
Open `IT_Service_Ticket_Classification_Dataset.ipynb` in Jupyter Notebook / Google Colab and update the CSV path if running locally.

### Use Case & Usage

We can use this tool whenever we receive an email or document as an IT service ticket—simply copy and paste that email or document into the **Ticket Document Text** box, and it will immediately identify which topic group (`Access`, `Administrative rights`, `HR Support`, `Hardware`, `Internal Project`, `Miscellaneous`, `Purchase`, or `Storage`) the email or document belongs to.

1. Open `index.html` in a web browser.
2. Paste the IT service ticket email or document into the **Ticket Document Text** box.
3. Click **Predict Category** (or press `Ctrl + Enter`) to view the **Predicted Topic Group**.

### IT Service Ticket Classification Dashboard

![IT Service Ticket Classification Dashboard](images/dashboard_result.png)

---

**Author:** Mohammed Raiyan A
