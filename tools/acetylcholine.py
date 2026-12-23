"""One computational conformer of acetylcholine, PubChem CID 187."""
from rdkit import Chem
from rdkit.Chem import AllChem
from pathlib import Path
import json
mol=Chem.AddHs(Chem.MolFromSmiles('CC(=O)OCC[N+](C)(C)C'))
assert AllChem.EmbedMolecule(mol,randomSeed=14)==0
assert AllChem.MMFFOptimizeMolecule(mol,maxIters=1000)==0
xyz=mol.GetConformer().GetPositions()
xyz-=xyz.mean(axis=0)
v=dict(atoms=[[a.GetSymbol(),*coord.round(5)] for a,coord in zip(mol.GetAtoms(),xyz)],links=[[b.GetBeginAtomIdx(),b.GetEndAtomIdx(),b.GetBondTypeAsDouble()] for b in mol.GetBonds()])
Path('docs/acetylcholine.js').write_text('const acetylcholine='+json.dumps(v)+';\n')
