# Full Associative Cache Memory Machine Simulator (LRU vs MRU)
**Group 06 | CSARCH2 S40A**

### Important Links:
[MCO2 Test Cases](https://docs.google.com/document/d/1HuZBiC8rHQpe0A7WMg3pl--KqXmoQK3xvCPcb6bq138/edit?usp=sharing) | 
[Short Recording](https://drive.google.com/file/d/1hTHrDqxvjM6OjZesx6cxVGMFkcZ_jHHa/view?usp=sharing)

<br>

## Test Case Configurations

### Sequential
All four test configurations used the following input parameters to ensure a consistent comparison.
| Parameter             | Value      |
| --------------------- | ---------- |
| Block Size            | 2 words    |
| Cache Blocks          | 4 blocks   |
| Access Time           | 10ns       |
| Write Time            | 20ns       |
| Sequence Input        | Sequential | 
| Total Memory Accesses | 16         |

**Memory Sequence (16):**
0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7 


### Mid-Repeat
All four test configurations used the following input parameters to ensure a consistent comparison.
| Parameter             | Value      |
| --------------------- | ---------- |
| Block Size            | 2 words    |
| Cache Blocks          | 4 blocks   |
| Access Time           | 10ns       |
| Write Time            | 20ns       |
| Sequence Input        | Mid-Repeat | 
| Total Memory Accesses | 40         |

**Memory Sequence (40):**
0, 1, 2, 3, 0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7, 3, 2, 1, 0, 7, 6, 5, 4, 3, 2, 1, 0,7, 6, 5, 4, 3, 2, 1, 0


### Mid-Repeat
All four test configurations used the following input parameters to ensure a consistent comparison.
| Parameter             | Value      |
| --------------------- | ---------- |
| Block Size            | 2 words    |
| Cache Blocks          | 4 blocks   |
| Access Time           | 10ns       |
| Write Time            | 20ns       |
| Sequence Input        | Random     | 
| Total Memory Accesses | 64         |

**Memory Sequence (64):**
7, 26, 352, 39, 362, 572, 430, 418, 849, 939, 732, 1001, 768, 763, 292, 569, 718, 817, 371, 480, 185, 252, 475, 661, 735, 783, 46, 35, 815, 632, 405, 395, 324, 664, 141, 839, 144, 827, 1004, 387, 833, 346, 92, 788, 760, 879, 636, 176, 103, 835, 535, 39, 442, 73, 798, 142, 957, 41, 880, 457, 482, 142, 779, 77 
