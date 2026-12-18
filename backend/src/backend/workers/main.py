import asyncio
import multiprocessing
import os
import signal

from backend.workers.worker import create_worker


async def main():
    worker = create_worker()
    shutdown_event = asyncio.Event()
    loop = asyncio.get_running_loop()

    for sig in (signal.SIGINT, signal.SIGTERM):
        loop.add_signal_handler(sig, shutdown_event.set)

    print(f"Worker started | PID: {os.getpid()}")

    try:
        await shutdown_event.wait()
    finally:
        print(f"Worker shutting down | PID: {os.getpid()}")
        await worker.close()


def run_worker():
    asyncio.run(main())


if __name__ == "__main__":
    cpu_count = os.cpu_count() or 1

    print(f"Starting {cpu_count} worker processes")

    processes = []

    for i in range(cpu_count):
        process = multiprocessing.Process(
            target=run_worker,
            name=f"whaledb-worker-{i}"
        )
        process.start()
        processes.append(process)

    try:
        for process in processes:
            process.join()
    except KeyboardInterrupt:
        print("Shutting down workers...")

        for process in processes:
            process.terminate()

        for process in processes:
            process.join()