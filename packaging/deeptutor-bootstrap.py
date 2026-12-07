"""Start the bundled Windows backend with the app's exam extraction settings."""

import runpy
from urllib.parse import urlsplit

from deeptutor_identity import configure_app_identity
from deeptutor_output_tokens import configure_output_tokens, exam_extraction


def configure_exam_extraction():
    from deeptutor.tools.question import question_extractor

    complete = question_extractor.llm_complete

    async def complete_exam_extraction(**options):
        host = urlsplit(options.get("base_url") or "").hostname
        is_deepseek = host == "api.deepseek.com" or (
            host is None and options.get("binding") == "deepseek"
        )
        token = exam_extraction.set(True)
        try:
            if not is_deepseek:
                return await complete(**options)
            # This step copies questions into JSON, so disable the thinking phase.
            options["reasoning_effort"] = "none"
            answer = await complete(**options)
            if answer and answer.strip():
                return answer

            # DeepSeek can still occasionally return an empty answer in JSON mode.
            options.pop("response_format", None)
            answer = await complete(**options)
            if not answer or not answer.strip():
                raise ValueError("DeepSeek 两次返回空内容，未提取到试卷题目。请缩小试卷范围后重试。")
            return answer
        finally:
            exam_extraction.reset(token)

    question_extractor.llm_complete = complete_exam_extraction


if __name__ == "__main__":
    import numpy  # Preload before MarkItDown discovers formats on Windows.

    configure_output_tokens()
    configure_app_identity()
    configure_exam_extraction()
    runpy.run_module("deeptutor_cli.main", run_name="__main__", alter_sys=True)
