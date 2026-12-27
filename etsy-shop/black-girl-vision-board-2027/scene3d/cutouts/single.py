import sys; src=open('cells.py').read()
# every named cell alone through the model
src=src.replace("C = [t for t in C if not os.path.exists(f'{out}/{nm(t)}.png')]","C = [t for t in C if nm(t) in sys.argv[4:]]").replace("range(0, len(C), 4)","range(len(C))").replace("C[q:q + 4]","C[q:q + 1]").replace("M = np.vstack([np.hstack(X[:2]), np.hstack(X[2:])])","M = X[0]").replace("(1168, 1168)","(584, 584)")
exec(src)
