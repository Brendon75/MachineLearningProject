from voyager import Voyager

mc_port = "FIVE_DIGIT_PORT_NUMBER"
openai_api_key = "YOUR_OPENAI_API_KEY"

# First instantiate Voyager with skill_library_dir.
voyager = Voyager(
    mc_port=mc_port,
    openai_api_key=openai_api_key,
    skill_library_dir="CHOSEN_SKILL_LIBRARY_DIRECTORY", # Load a learned skill library.
    ckpt_dir="YOUR_ckpt_DIRECTORY", # Feel free to use a new dir. Do not use the same dir as skill library because new events will still be recorded to ckpt_dir. 
    resume=False,
    action_agent_model_name="gpt-4.1",
    curriculum_agent_model_name="gpt-4.1",
    curriculum_agent_qa_model_name="gpt-4.1-mini",
    critic_agent_model_name="gpt-4.1",
    skill_manager_model_name="gpt-4.1-mini",
)

# Run task decomposition
task = "YOUR_CHOSEN_TASK" # ex. "Craft a diamond pickaxe"
sub_goals = voyager.decompose_task(task=task)
voyager.inference(sub_goals=sub_goals)