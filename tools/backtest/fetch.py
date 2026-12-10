"""Download gold futures (GC=F) candles from Yahoo Finance into data/.
Needs: pip install yfinance. Yahoo keeps 1h for ~730 days, 5m/15m for 60 days."""
import os, yfinance as yf
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')
for iv, per in (('1h', '730d'), ('15m', '60d'), ('5m', '60d')):
    yf.download('GC=F', period=per, interval=iv, progress=False, auto_adjust=False).to_csv(os.path.join(OUT, f'gc_{iv}.csv'))
