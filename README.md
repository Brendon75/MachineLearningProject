# Voyager: Exploration and Crafting Performance in Minecraft

### Video Link
https://youtu.be/iJmVUuTJUCQ

## Team and Responsibilities
Brendon Mustachio - Module designer, developer, and researcher

Selvin White - Module designer, developer, and researcher

**Course:** CSCE 585: Machine Learning Systems  
**Project Type:** Replication and experimental evaluation

This project evaluates Voyager, an LLM-powered Minecraft agent that generates executable programs and stores verified programs as reusable skills.

Our investigation focuses on consistency across repeated exploration and crafting trials. We measure item discovery, biome variety, and prompting iterations required to complete selected tasks.

The team collaborates on experiment preparation, trial execution, data collection, visualization, and preparation of the final report and presentation.

## Project Overview

Voyager combines task selection, executable skill reuse, and feedback-driven program revision to operate in Minecraft.

Our recorded experiments include:

- Three exploration trials.
- Three diamond-pickaxe crafting trials.
- Three golden-sword crafting trials.
- Three lava-bucket trials.
- Three compass-crafting trials.
- One trial for each item with no skill library.

The project distinguishes our measurements from results published by the original Voyager authors.

## Problem and Motivation

An autonomous agent should do more than complete a task once. Its behavior should be evaluated across repeated attempts and different environmental conditions.

Minecraft provides a useful environment for studying this challenge because tasks involve dependencies. Gathering materials supports tool construction, tools enable access to additional resources, and those resources support more advanced objectives.

Voyager addresses these dependencies using generated programs and reusable skills. However, successful completion alone does not describe how consistently the system operates or how much interaction effort it requires.

Our project investigates these questions through repeated trials.

From a machine learning systems perspective, we examine:

- Consistency of exploration output.
- Variation in task-completion effort.
- The relationship between successful completion and efficiency.
- Requirements for reproducible evaluation of an agent system.

Prompting iterations measure interaction effort. They do not directly measure elapsed time, API cost, or hardware utilization.

## Research Questions

Our primary research question is:

> How consistently does our Voyager setup explore and complete crafting tasks across repeated trials?

| Research Question | Finding or Current Status |
| --- | --- |
| How consistently does Voyager discover unique items? | Our three exploration trials reported 59, 38, and 52 unique items. |
| Does crafting effort differ across tasks? | Mean completion effort ranged from 14.7 iterations for diamond pickaxe to 31.7 for lava bucket. |
| Which task showed the greatest variation? | Lava bucket had the largest sample standard deviation: 9.1 iterations. |
| Which task showed the smallest variation? | Compass had the smallest sample standard deviation: 2.1 iterations. |
| Did the recorded crafting trials reach their objectives? | All 12 recorded crafting trials reached their target items. |
| Does the skill library improve performance? | A controlled comparison with skills disabled is proposed as future work. |

## Project Refinements

The project transitioned from medical machine learning to evaluating Voyager.

We narrowed the investigation to observable exploration and crafting outcomes, collected repeated-trial measurements, and created figures to show progress toward task completion.

Reporting decisions include:

- Separating our results from published reference values.
- Reporting individual trials alongside averages.
- Defining the meaning of the ± notation.
- Distinguishing biome variety from travel distance.
- Separating completed experiments from proposed future work.
- Avoiding runtime or cost claims based only on iteration counts.

## Related Work

### Voyager

Wang et al. introduced Voyager as an open-ended embodied agent that accumulates executable Minecraft skills.

Its core components are:

1. An automatic curriculum.
2. A skill library.
3. An iterative prompting mechanism using environmental feedback, execution errors, and verification.

Voyager provides the foundation for our replication study.

- Paper: https://arxiv.org/abs/2305.16291
- Website: https://voyager.minedojo.org/
- Implementation: https://github.com/MineDojo/Voyager

### ReAct

ReAct interleaves reasoning and actions, allowing an agent to update its plans using observations from an external environment.

It provides relevant background for understanding how agents respond to changing conditions during task execution.

- Paper: https://arxiv.org/abs/2210.03629

### Reflexion

Reflexion uses linguistic feedback and reflective memory to guide later attempts without updating the underlying model weights.

It provides context for studying how agents retain experience and use feedback to improve subsequent decisions.

- Paper: https://arxiv.org/abs/2303.11366

These systems motivate evaluating the complete agent pipeline, including memory and feedback, alongside the language model.

## System Design

| Component | Information Used | Function |
| --- | --- | --- |
| Automatic curriculum | Current state and previous progress | Select an appropriate objective |
| Skill retrieval | Task context and stored skill descriptions | Retrieve relevant executable programs |
| Code generation | Objective, retrieved programs, and control APIs | Generate a program for the task |
| Minecraft execution | Generated program | Carry out actions in the environment |
| Feedback collection | Environmental observations and execution errors | Identify unmet requirements or invalid actions |
| Success verification | Task description and resulting state | Evaluate whether the objective was completed |

Verified programs enter the skill library. Unsuccessful attempts receive feedback for further revision.

### Skill Storage and Reuse

In the original Voyager design, skills are indexed through embeddings of their descriptions. The system retrieves the five most relevant skills to support new program generation.

Existing routines can be composed into more complex programs, allowing previously developed behavior to support later objectives.

## Software Requirements

The upstream Voyager repository lists the following requirements:

| Requirement | Upstream Guidance |
| --- | --- |
| Python | Version 3.9 or later |
| Node.js | Version 16.13.0 or later |
| Minecraft | A configured game instance |
| Environment modifications | Compatible Fabric mods |
| Dependencies | Python and Node.js packages specified by Voyager |

These describe upstream installation requirements rather than the exact configuration of our recorded trials.

Installation instructions:

https://github.com/MineDojo/Voyager

For a reproducible experiment, use the Voyager dependency versions, Minecraft configuration, model identifiers from the .py files, and Voyager code revision used.

## Experimental Setup

| Measurement | Recorded Experiment |
| --- | --- |
| Exploration | Three runs ending at 162, 163, and 162 prompting iterations |
| Crafting tasks | Diamond pickaxe, golden sword, lava bucket, and compass |
| Repeated crafting trials | Three per task, totaling 12 recorded trials |
| Skill-library condition | Enabled for all recorded crafting trials |
| Exploration metrics | Reported unique items and distinct biome types |
| Crafting metric | Prompting iterations to first reported success |

Exploration runs and task-specific crafting trials are separate measurements.

## Evaluation Metrics

### Unique Items

The reported number of distinct item types recorded during an exploration trial.

Reproducibility requires documenting whether this count represents items ever acquired, currently held items, or another inventory-derived measure.

### Biome Variety

The number of distinct biome types listed for a trial.

This metric describes environmental variety. It does not measure distance traveled, revisits, or explored area.

### Iterations to Success

The number of prompting iterations before the first reported completion of a crafting objective.

### Recorded Task Completion

Whether a recorded trial reached its target item.

Completion counts describe the supplied trial records and should not be interpreted as guaranteed reliability in other environments.

### Mean and Sample Standard Deviation

We summarize repeated measurements using the mean and sample standard deviation.

The sample standard deviation uses a denominator of n − 1.

In our results, **mean ± SD** describes the average and observed variation across three trials. It is not a guaranteed interval containing future outcomes.

## Results

### Exploration Performance

| Trial | Ending Iteration | Unique Items | Distinct Biome Types |
| --- | ---: | ---: | ---: |
| Trial 1 | 162 | 59 | 7 |
| Trial 2 | 163 | 38 | 6 |
| Trial 3 | 162 | 52 | 5 |

Summary:

- Mean unique-item count: **49.7**
- Sample standard deviation: **10.7**
- Observed item-count range: **38–59**
- Difference between highest and lowest totals: **21 items**
- Distinct biome types across all trials: **14**

The item totals varied despite similar exploration lengths, demonstrating the value of evaluating multiple runs.

### Biomes Encountered

| Trial | Recorded Biomes |
| --- | --- |
| Trial 1 | Desert, dripstone caves, forest, plains, river, savanna, wooded badlands |
| Trial 2 | Beach, birch forest, forest, ocean, old-growth birch forest, river |
| Trial 3 | Beach, cold ocean, old-growth spruce taiga, river, taiga |

The trials encountered different environment combinations. These observations alone do not establish that biome differences caused the variation in item discovery.

### Crafting Performance

All values below are prompting iterations to first reported success with the skill library enabled and disabled.

| Task | Trial 1 | Trial 2 | Trial 3 | Mean ± Sample SD | No Library |
| --- | ---: | ---: | ---: | ---: | ---: |
| Diamond pickaxe | 13 | 18 | 13 | **14.7 ± 2.9** | 17 |
| Golden sword | 20 | 18 | 30 | **22.7 ± 6.4** | 21 |
| Lava bucket | 25 | 28 | 42 | **31.7 ± 9.1** | 23 |
| Compass | 18 | 17 | 21 | **18.7 ± 2.1** | 27 |

Each task has three recorded trials aside from no library, those having one.

### Completion and Observed Ranges

| Task | Recorded Completions | Minimum Iterations | Maximum Iterations | Range |
| --- | ---: | ---: | ---: | ---: |
| Diamond pickaxe | 3/3 | 13 | 18 | 5 |
| Golden sword | 3/3 | 18 | 30 | 12 |
| Lava bucket | 3/3 | 25 | 42 | 17 |
| Compass | 3/3 | 17 | 21 | 4 |

All 16 recorded crafting trials reached their target items.

Lava bucket had the highest average effort and largest observed range. Compass had the smallest observed range and sample standard deviation.

### Published Reference Comparison

| Task | Our Mean Iterations (Library) | Published Voyager Mean Iterations (Library) | Our Iterations (No Library) | Published Voyager Mean Iterations (No Library) |
| --- | ---: | ---: | ---: | ---: |
| Diamond pickaxe | 14.7 | 19 | 17 | 36 |
| Golden sword | 22.7 | 18 | 21 | 30 |
| Lava bucket | 31.7 | 21 | 23 | 27 |
| Compass | 18.7 | 18 | 27 | 26 |

Published reference means come from Table 2 of the Voyager paper.

These are descriptive comparisons across potentially different conditions. They do not establish overall superiority or isolate the effect of skill reuse.

## Published Evidence Supporting the Design

The original Voyager study reported the following ablations:

| Published Experiment | Reported Effect |
| --- | --- |
| Replace the automatic curriculum with a random curriculum | 93% fewer discovered items |
| Remove self-verification | 73% fewer discovered items |
| Use GPT-4 rather than GPT-3.5 for code generation | 5.7 times as many discovered items |

These are published item-discovery results, not measurements from our experiment or estimates of runtime savings.

They motivate future controlled tests of individual system components.

Source: Voyager paper, Section 3.4.

## Figures and Visualizations

Our experimental visualizations include:

- Item discovery across three exploration trials.
- Progress toward crafting a diamond pickaxe.
- Progress toward crafting a golden sword.
- Progress toward obtaining a lava bucket.
- Progress toward crafting a compass.

### Figure Interpretation

The crafting plots display recorded milestones and task-completion iterations.

The curves interpolate observations. Their smoothness does not imply continuous measurement.

Vertical milestone spacing represents task categories rather than equal amounts of work.

Figures should include:

- A descriptive title.
- Clearly labeled axes.
- A legend identifying each trial.
- Completion values where appropriate.
- A caption explaining the main observation.
- A source label distinguishing our experiment from published results.

## Findings and Implications

### Exploration Needs Repeated Trials

Item totals ranged from 38 to 59, with a mean of 49.7 and sample standard deviation of 10.7.

A single run would conceal part of the observed variation. Evaluations should report individual results and spread alongside averages.

### Crafting Predictability Varies by Task

Lava bucket averaged 31.7 ± 9.1 iterations, compared with 18.7 ± 2.1 for compass.

Task-specific iteration budgets should account for differences in observed effort and variation.

### Completion Does Not Fully Describe Efficiency

All recorded crafting trials succeeded, but their iteration counts ranged from 13 to 42.

A broader systems evaluation should consider success alongside interaction effort, elapsed time, and API usage.

### Skill Reuse Requires a Controlled Test

The current crafting trials describe performance with skills enabled.

A matched comparison with skills disabled is needed to estimate the contribution of skill reuse.

## Demonstration Plan

The project demonstration will connect recorded agent behavior to the experimental results.

1. Introduce a crafting objective and its prerequisites.
2. Display the corresponding progress graph.
3. Identify each trial’s completion iteration.
4. Compare the trial outcomes and variation.
5. Explain the role of feedback and reusable programs.

A live run can illustrate current behavior. Recorded results provide evidence across repeated trials.

The demonstration should distinguish live behavior from the measurements used to calculate summary statistics.

## Future Evaluation Plan

We propose a controlled comparison of skill-library access.

| Design Choice | Proposed Setting |
| --- | --- |
| Conditions | Skill library enabled versus disabled |
| Tasks | The same four crafting tasks |
| Repetitions | Five matched seeds per task and condition |
| Controls | Same model, world snapshot, starting inventory, and task budget |
| Measurements | Success, iterations, elapsed time, and API tokens |

Proposed experiment:

**4 tasks × 5 seeds × 2 conditions = 40 trials**

These are proposed follow-up trials, separate from our completed observations.

### Future Hypothesis

Access to relevant learned skills may reduce repeated program generation and task-completion effort.

Retrieval overhead and library preparation should also be considered when evaluating total system cost.

## Project Deliverables

### Completed Experimental Records

- Three exploration-trial summaries.
- Sixteen crafting-trial measurements.
- Biome lists and coverage counts.
- Exploration and crafting progress plots.
- Summary statistics and comparison tables.

### Final Project Materials

- Final report describing motivation, design, methodology, results, and limitations.
- Presentation explaining the experiment and findings.
- Experiment configurations and reproduction instructions.
- Supporting logs, analysis scripts, and figure-generation materials for released results.

## Course Milestones

| Milestone | Focus |
| --- | --- |
| Week 4: Motivation | Problem definition, related work, research questions, and scope |
| Week 8: Design and Initial Experiments | System overview, preliminary measurements, figures, and adjustments |
| Week 15: Final Deliverables | Completed analysis, final report, presentation, and reproducibility materials |

## Risks and Mitigations

| Risk | Mitigation |
| --- | --- |
| Results vary across environments | Repeat trials and record world seeds, starting states, and available resources. |
| Small samples encourage broad conclusions | Report individual trials and descriptive statistics; expand the sample before generalizing. |
| A verifier incorrectly reports success | Independently check target-item possession or task-specific state where possible. |
| Iterations are confused with runtime or cost | Measure iterations, elapsed seconds, and API usage separately. |
| Published results use different conditions | Clearly label reference values and document configuration differences. |
| Graphs imply more detail than was recorded | Explain interpolation and preserve underlying milestone observations. |
| Software changes affect reproducibility | Record model identifiers, code revisions, dependencies, and environment settings. |
| Long runs consume the experiment budget | Use consistent stopping rules and retain interrupted or unsuccessful attempts in the log. |

## Limitations

The current sample includes three exploration runs and three recorded trials per crafting task.

These observations support descriptive analysis but provide limited evidence about performance across other worlds or configurations.

Biome counts describe environmental variety rather than travel distance.

Iteration counts describe interaction effort rather than elapsed-time efficiency or API cost.

The next evaluation should use matched conditions, consistent stopping rules, and explicit resource measurements.

## Reproducibility Plan

Each released experiment should record:

- Trial identifier and objective.
- World seed and starting inventory.
- Minecraft, dependency, and model versions.
- Voyager code revision and configuration.
- Skill-library source and update policy.
- Task stopping rules.
- Success-verification procedure.
- Definition of a prompting iteration.
- Unique-item counting rule.
- Milestone observations.
- Final outcome and iteration count.
- Any excluded, interrupted, or unsuccessful attempts.

The analysis process should:

1. Read trial values from preserved records.
2. Calculate means and sample standard deviations.
3. Generate tables and figures from the same data.
4. Link reported measurements to their source trials.
5. Document any filtering or exclusions.

Future resource measurements should include elapsed time, API calls, and input/output tokens.

API credentials must remain outside the repository.

## References

1. Wang, G., et al. (2023). *Voyager: An Open-Ended Embodied Agent with Large Language Models.*  
   https://arxiv.org/abs/2305.16291

2. Voyager project website.  
   https://voyager.minedojo.org/

3. MineDojo/Voyager implementation.  
   https://github.com/MineDojo/Voyager

4. Yao, S., et al. *ReAct: Synergizing Reasoning and Acting in Language Models.*  
   https://arxiv.org/abs/2210.03629

5. Shinn, N., et al. (2023). *Reflexion: Language Agents with Verbal Reinforcement Learning.*  
   https://arxiv.org/abs/2303.11366

6. Our Voyager experiment records and progress plots, summarized November 28–29, 2026.
