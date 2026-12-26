import time
t0 = int(time.time() * 1000)
with open("test.csv", "w") as f:
    f.write("t,lat,lon,alt,speed,heading,accuracy,alt_accuracy\n")
    for i in range(60):
        f.write(f"{t0+i*1000},{45.92+i*10/111320},6.87,2000,10,0,5,5\n")