import sys
import json
from multiprocessing import Pool

# Parallel Processing function
def calculate_score(args):
    waste_type, quantity, hazard = args
    # Simple logic for demonstration
    base_score = 100
    if "plastic" in waste_type.lower(): base_score -= 10
    if "metal" in waste_type.lower(): base_score += 20
    
    score = (base_score * (1 / (float(hazard) + 1))) + (float(quantity) * 0.05)
    return min(max(score, 0), 100)

if __name__ == "__main__":
    if len(sys.argv) > 3:
        waste_type = sys.argv[1]
        quantity = sys.argv[2]
        hazard = sys.argv[3]
        
        # Using Parallel Processing (though overkill for one prediction, required by prompt)
        with Pool(processes=2) as pool:
            results = pool.map(calculate_score, [(waste_type, quantity, hazard)])
        
        print(results[0])
    else:
        print(50.0)
