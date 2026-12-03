# SportsMM

**SportsMM: A Sports Multimodal Understanding Benchmark with Controller-Augmented Reasoning Agent**

**9,109 Images · 10,101 Annotations · 8 Sports · 6 Tasks · 3 Understanding Dimensions**

SportsMM evaluates multimodal large language models (MLLMs) on sports image understanding. Alongside the benchmark, we introduce **CASRA**, a training-free agent that adaptively constructs sports reasoning chains using specialized modules and retrieved sports knowledge.

[Benchmark](#sportsmm-benchmark) · [CASRA](#casra) · [Results](#main-results) · [Run](#run-casra) · [Availability](#availability)

## Overview

Sports understanding requires more than recognizing players and objects: models must connect visual evidence with **spatial relations, sports rules, and visible match states**. SportsMM brings these three understanding dimensions into a unified evaluation across complementary tasks and sports.

- **SportsMM** evaluates visual question answering, referring expression comprehension, referring expression segmentation, counting, and captioning within one image-text benchmark.
- **CASRA** uses a dynamic controller and a frozen MLLM backbone to select and execute reasoning modules without additional training.
- **Experiments** compare open- and closed-source MLLMs, evaluate CASRA across four backbones, and examine its components and generalization to SportR.

## SportsMM Benchmark

![Representative examples of the six SportsMM tasks](assets/tasks.png)

*Examples of Counting, VQA, REC, RES, Region Captioning, and Global (Image) Captioning.*

SportsMM contains **9,109 unique images** and **10,101 task annotations** from badminton, baseball, basketball, curling, darts, snooker, soccer, and table tennis.

| Task                                     | Expected output                                      | Annotations |
| ---------------------------------------- | ---------------------------------------------------- | -----------:|
| Visual Question Answering (VQA)          | An answer grounded in the sports image               | 2,764       |
| Referring Expression Comprehension (REC) | A bounding box for the referred target               | 2,617       |
| Referring Expression Segmentation (RES)  | A pixel-level mask for the referred target           | 975         |
| Counting                                 | An integer count of the specified objects or players | 1,729       |
| Global Captioning                        | A description of the entire image                    | 991         |
| Region Captioning                        | A description of a designated region                 | 1,025       |
| **Total**                                |                                                      | **10,101**  |

<details>
<summary><strong>Annotation distributions across sports and tasks</strong></summary>

![SportsMM annotation distributions across eight sports and six tasks](assets/dataset_distribution.png)

The charts show annotation counts. An image can contribute annotations to more than one task.

</details>

## CASRA

![CASRA architecture with a dynamic controller, reasoning history, specialized modules, and retrieved sports knowledge](assets/casra_framework.png)

CASRA progressively constructs a reasoning chain by selecting specialized modules according to the task query and accumulated reasoning history. The modules share a frozen MLLM backbone, while retrieved sports knowledge supports domain-specific reasoning.

| Module     | Responsibility                                       |
| ---------- | ---------------------------------------------------- |
| *Evidence* | Extract relevant visual observations.                |
| *Relation* | Analyze spatial relations and interactions.          |
| *State*    | Interpret the current game state.                    |
| *Entity*   | Associate task-relevant roles with visual instances. |
| *Rule*     | Apply relevant sports rules.                         |
| *Target*   | Produce the final task-specific output.              |

The controller adapts module selection to each query rather than following a fixed sequence.

## Main Results

### Baseline Performance

Baseline performance on SportsMM from the main paper, Table 2. All models use direct answering. Best results across all models are in bold. Avg is the sample-weighted score across six tasks, excluding REC and RES mIoU.

**Closed-source Models**

| Model | VQA Acc. | REC Acc.@0.5 | REC mIoU | RES mIoU | RES P@0.5 | Counting Acc. | Global Cap. | Region Cap. | Avg |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Claude Sonnet 4.6 | **76.86** | 52.56 | 46.18 | 56.51 | 62.67 | 60.96 | 71.00 | **75.50** | 65.64 |
| GPT-5.6-luna | 74.46 | 58.18 | 49.95 | 58.95 | 64.33 | 47.88 | 73.67 | 71.67 | 64.20 |
| GPT-5.4-mini | 70.62 | 31.21 | 31.87 | 40.13 | 44.33 | 46.04 | 75.33 | 64.17 | 53.30 |

**Open-source Models**

| Model | VQA Acc. | REC Acc.@0.5 | REC mIoU | RES mIoU | RES P@0.5 | Counting Acc. | Global Cap. | Region Cap. | Avg |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| InternVL3-38B | 70.62 | 38.45 | 35.56 | 32.31 | 30.67 | 53.22 | **76.00** | 71.33 | 55.88 |
| LLaVA-NeXT-34B | 49.52 | 33.58 | 32.06 | 37.60 | 40.00 | 42.54 | 48.33 | 42.17 | 42.38 |
| Qwen2.5-VL-7B-Instruct | 63.43 | 55.31 | 48.54 | 53.47 | 57.67 | 44.75 | 70.83 | 64.50 | 58.28 |
| InternVL3-8B | 61.03 | 30.59 | 31.07 | 31.79 | 34.00 | 44.20 | 71.33 | 68.33 | 49.22 |
| Muse Glimmer-30B | 73.62 | 54.81 | 46.63 | 54.18 | 58.33 | **64.83** | 73.33 | 68.67 | 65.17 |
| Gemma4-31B | 76.26 | **72.53** | **61.90** | **74.30** | **82.00** | 64.09 | 73.83 | 72.00 | **73.05** |
| Qwen3.6-27B | 73.74 | 57.43 | 51.12 | 58.98 | 64.67 | 57.27 | 72.50 | 73.33 | 65.55 |
| Qwen3-VL-32B | 70.98 | 61.05 | 55.95 | 61.91 | 67.67 | 51.57 | 72.00 | 70.50 | 64.70 |


### CASRA Comparison on SportsMM

CASRA achieves the highest overall score among direct answering, CoT prompting, and CASRA on all four evaluated backbones. Improvements vary across individual tasks.

| Backbone         | Baseline | Baseline+CoT | CASRA     |
| ---------------- | --------:| ------------:| ---------:|
| Gemma4-31B       | 73.05    | 75.42        | **78.95** |
| Muse Glimmer-30B | 65.17    | 63.58        | **67.67** |
| Qwen3.6-27B      | 65.55    | 70.09        | **72.32** |
| Qwen3-VL-32B     | 64.70    | 66.76        | **71.47** |

*Overall Avg (%) from the main paper, Table 3. Baseline uses direct answering; Baseline+CoT uses single-generation CoT prompting. Avg is the sample-weighted score across six tasks, excluding the separately reported REC and RES mIoU.*

### Generalization to SportR

External evaluation on SportR also shows higher overall scores with CASRA across the same four backbones.

| Backbone         | Baseline | CASRA     |
| ---------------- | --------:| ---------:|
| Gemma4-31B       | 31.06    | **38.38** |
| Muse Glimmer-30B | 32.43    | **35.77** |
| Qwen3.6-27B      | 35.11    | **39.60** |
| Qwen3-VL-32B     | 34.78    | **37.39** |

*SportR overall Avg (%) from the main paper, Table 5. Scores follow the SportR evaluation protocol.*

<details>
<summary><strong>Qualitative example: basketball scoring</strong></summary>

![Basketball example comparing an incorrect CoT answer with CASRA reasoning that identifies a three-point shot](assets/basketball_case.png)

CASRA connects the shooter's position relative to the three-point line with the relevant scoring rule to identify a three-point shot.

</details>

## Run CASRA

The commands below use the current **Gemma4-31B** implementation on Linux with an NVIDIA GPU and a compatible CUDA runtime. They require the code, dataset, and local model checkpoints; these are not included in this overview package.

### Environment

Set the project and model paths to your local locations. The project layout is `code/CASRA/` and `dataset/`, with `dataset/annotation.json` and task image folders such as `dataset/vqa/image/`.

```bash
export SPORTSMM_ROOT=/path/to/SportsMM
export DATASET_ROOT="$SPORTSMM_ROOT/dataset"
export MODEL_PATH=/models/gemma-4-31B-it-FP8-dynamic
export GEMMA_ASSISTANT_MODEL=/models/gemma-4-31B-it-assistant
export EMBEDDING_MODEL_PATH=/models/all-MiniLM-L6-v2
export RUN_ROOT="$SPORTSMM_ROOT/runs/main_experiment"

cd "$SPORTSMM_ROOT/code/CASRA"
python -m pip install -r requirements.txt
```

The recorded environment uses Python 3.12.14. Install PyTorch and torchvision compatible with your CUDA runtime. RES inference additionally requires the SAM 2.1 checkpoint.

### VQA, REC, and Counting

Set `TASK` to `vqa`, `rec`, or `count` and run:

```bash
TASK=vqa

python main.py \
  --task_type "$TASK" \
  --image-dir "$DATASET_ROOT/$TASK/image" \
  --annotations-json "$DATASET_ROOT/annotation.json" \
  --model "$MODEL_PATH" \
  --embedding-model-path "$EMBEDDING_MODEL_PATH" \
  --knowledge-json kb/sports_unified_kb.json \
  --batch-size 16 \
  --output-dir "$RUN_ROOT/$TASK"
```

Add `--include-baseline` to also run direct answering on the same inputs. Omit `--sport` for automatic sport recognition, or supply an explicit sport such as `--sport Basketball`.

The example uses the full annotation file. For the paper's three sampled evaluations, replace `--annotations-json` and `--image-dir` with each fixed subset's inputs and image directory, and use a separate output directory for each run. Input records must contain `image_name` and `text`. Use the same evaluation subsets for all methods.

### RES

Run CASRA bounding-box inference and SAM mask generation with a single command:

```bash
python main.py \
  --task_type res \
  --image-dir "$DATASET_ROOT/res/image" \
  --annotations-json "$DATASET_ROOT/annotation.json" \
  --model "$MODEL_PATH" \
  --embedding-model-path "$EMBEDDING_MODEL_PATH" \
  --knowledge-json kb/sports_unified_kb.json \
  --batch-size 16 \
  --sam-checkpoint /models/sam2.1_hiera_large.pt \
  --sam-variant large \
  --output-dir "$RUN_ROOT/res"
```

RES evaluation uses predicted-mask IoU. The current inference implementation above uses SAM 2.1.

### Global Captioning

Run the global caption instruction recorded in the experiment:

```bash
python main.py \
  --task_type vqa \
  --image-dir "$DATASET_ROOT/global_caption/image" \
  --question "Describe the main visible subjects and the primary action or event in this single sports image in one or two concise English sentences. Include only details supported by the image." \
  --model "$MODEL_PATH" \
  --embedding-model-path "$EMBEDDING_MODEL_PATH" \
  --knowledge-json kb/sports_unified_kb.json \
  --batch-size 16 \
  --output-dir "$RUN_ROOT/global_caption"
```

### Region Captioning

Set `REGION_IMAGE_DIR` to the prepared region-composite directory. 

```bash
export REGION_IMAGE_DIR=/path/to/prepared/region_composites

python main.py \
  --task_type vqa \
  --image-dir "$REGION_IMAGE_DIR" \
  --question "The left panel shows the full sports image with the target region outlined in red. The right panel enlarges that same region. Describe the visible people, objects, text, actions, or interactions in the target region in one or two detailed English sentences. Use the full scene only to clarify the region, and do not infer unseen events." \
  --model "$MODEL_PATH" \
  --embedding-model-path "$EMBEDDING_MODEL_PATH" \
  --knowledge-json kb/sports_unified_kb.json \
  --batch-size 16 \
  --output-dir "$RUN_ROOT/region_caption"
```

For both caption tasks, use the fixed subset's image directory for each sampled evaluation. The shared `--question` supplies the caption instruction to every image; no caption reference text is passed to the model. Add `--include-baseline` to also obtain direct-answering captions on the same inputs.

### Outputs

Inference writes result JSON files and reasoning traces to `--output-dir`. These commands cover CASRA inference and its optional direct-answering baseline.

## Availability

The SportsMM dataset is publicly available on [Hugging Face](https://huggingface.co/datasets/seavislab/SportsMM). Code will be released soon. Paper links and citation information will be added when a public version is available.
