from voyager import Voyager

mc_port = "FIVE_DIGIT_PORT_NUMBER"
openai_api_key = "YOUR_OPENAI_API_KEY"

voyager = Voyager(
    mc_port=mc_port,
    openai_api_key=openai_api_key,
    action_agent_model_name="gpt-4.1",
    curriculum_agent_model_name="gpt-4.1",
    curriculum_agent_qa_model_name="gpt-4.1-mini",
    critic_agent_model_name="gpt-4.1",
    skill_manager_model_name="gpt-4.1-mini",
)

# start lifelong learning
voyager.learn()