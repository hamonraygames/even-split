# New water mechanics

The model: each cell's water is a linear balance, and forks split by weight. A mechanic fits if the settled amounts do not depend on time or on the order pipes were drawn.

| Idea | Metaphor | Model | Fractions it teaches | Icon | Verdict |
|---|---|---|---|---|---|
| **Overflow weir** | Strong: a pool fills one outlet, the surplus runs over the wall | The split depends on the amount: main gets `min(water, cap)`, the rest goes over. Repeat until it settles, as drains do | A fixed amount against a share; subtraction, "1 − 1/3" | Stone pool, blue arrow and white foam arrow | **Pick** |
| **Rain cloud** | Strong, everyone knows it | Adds n/d at a cell if a pipe passes there | Adding unlike fractions; adding before or after a fork gives different shares | Cloud with falling drops, `+1/2` | **Pick** |
| Leaky pipe | Strong | `keep` of 1 − n/d, a pump below ×1 | Fraction of a fraction | Cracked pipe, puddle | Good, but every level says spilled water is a mistake. Next in line if framed as evaporation |
| Check valve | Fair | Forbids a direction | None, pipes are already one-way | Flap | Adds nothing |
| Pressure reducer / hydrant | Fair | A cap with nowhere for the surplus | None beyond `thin` | Gauge | Same as `thin` |
| Aqueduct | Strong | A longer bridge | None, routing only | Arches | A bridge skin |
| Siphon | Weak: needs height | A tunnel | None | U-tube | Same as tunnels |
| Water tower | Strong | Storage does nothing in a steady flow | None | Tank on legs | Does not fit; as a source it is a spring |
| Sprinkler / fountain houses | Good | A house with several equal exits | Equal shares | Fountain | Same as a triple fork or a house skin |
| Dam / sluice gate | Strong | A gate the player sets: a tilt with a choice | Ratios | Gate and wheel | Needs new input and multiplies the solver's search |

## The two picks

- **Weir** `weirs: [[x, y, { main: 'E', over: 'S' }, 1, 3]]`: the first 1/3 leaves by `main`, the rest by `over`. It has fixed exits like a separator, so it costs no fork. The cap counts all colours together and a mix keeps its proportions.
- **Rain** `rain: [[x, y, 1, 2]]`: adds 1/2 blue water to a pipe through that cell. It is the opposite of a mill. Without a pipe, the rain just falls on the ground. A level with rain needs a blue spring.
