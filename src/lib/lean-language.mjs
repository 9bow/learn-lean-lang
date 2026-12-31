const lean = {
  name: 'lean',
  scopeName: 'source.lean',
  patterns: [
    { include: '#block-comment' },
    { name: 'comment.line.double-dash.lean', match: '--.*$' },
    {
      name: 'string.quoted.double.lean',
      begin: '"',
      end: '"',
      patterns: [{ name: 'constant.character.escape.lean', match: String.raw`\\.` }],
    },
    {
      name: 'keyword.control.lean',
      match: String.raw`\b(?:import|namespace|end|def|theorem|example|inductive|structure|class|instance|extends|abbrev|variable|section|open|export|noncomputable|syntax|macro|macro_rules|elab|infixl|set_option|mut|for|return|deriving|where|let|fun|match|with|if|then|else|do|by|termination_by|decreasing_by|calc|intro|exact|apply|cases|induction|generalizing|by_cases|classical|have|simp|only|simpa|unfold|rw|rfl|decide|ring|omega|linarith|obtain|rintro|rcases|refine|suffices|show|change|split|conv|constructor|grind|lia|vcgen|bv_decide|norm_num|field_simp|positivity|gcongr)\b`,
    },
    { name: 'keyword.other.directive.lean', match: '#[a-z_]+' },
    { name: 'support.type.lean', match: String.raw`\b(?:Nat|Int|Prop|Type|Bool|List|Option|Array|Fin|Finset|String|IO|Unit)\b|[ℕℤℝ]` },
    { name: 'constant.numeric.lean', match: String.raw`\b[0-9]+\b` },
  ],
  repository: {
    'block-comment': {
      name: 'comment.block.lean',
      begin: '/-',
      end: '-/',
      patterns: [{ include: '#block-comment' }],
    },
  },
};

export default lean;
