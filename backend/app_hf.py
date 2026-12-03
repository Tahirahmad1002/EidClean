import gradio as gr
from app import app as fastapi_app

# Create a minimal UI for Hugging Face to recognize it as a Gradio app
with gr.Blocks() as demo:
    gr.Markdown("# EidClean API is Live!\nGo to `/docs` to test the endpoints.")

# Mount your FastAPI app to the Gradio interface
app = gr.mount_gradio_app(fastapi_app, demo, path="/")

if __name__ == "__main__":
    app.launch(server_name="0.0.0.0", server_port=7860)