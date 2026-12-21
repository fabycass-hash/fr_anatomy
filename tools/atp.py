"""Generate the teaching conformer with RDKit 2026.09.3."""
from rdkit import Chem
from rdkit.Chem import AllChem,rdMolDescriptors
import json
m=Chem.AddHs(Chem.MolFromSmiles('Nc1ncnc2c1ncn2[C@@H]1O[C@H](COP(=O)([O-])OP(=O)([O-])OP(=O)([O-])[O-])[C@@H](O)[C@H]1O'))
assert AllChem.EmbedMolecule(m,randomSeed=42)==0
assert AllChem.UFFOptimizeMolecule(m,maxIters=2000)==0
print(rdMolDescriptors.CalcMolFormula(m))
coords=m.GetConformer().GetPositions()
atoms=[[a.GetSymbol(),*p] for a,p in zip(m.GetAtoms(),(coords-coords.mean(axis=0)).round(3).tolist())]
bonds=[[b.GetBeginAtomIdx(),b.GetEndAtomIdx()] for b in m.GetBonds()]
with open('atp.json','w') as f:
    json.dump(dict(atoms=atoms,bonds=bonds),f)
