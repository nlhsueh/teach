CC = gcc
CFLAGS = -Wall -Wextra -std=c11 -g

test: starter.c test_runner.c lab04.h
	$(CC) $(CFLAGS) starter.c test_runner.c -o test_runner
	./test_runner

test-sol: solution.c test_runner.c lab04.h
	$(CC) $(CFLAGS) solution.c test_runner.c -o test_runner
	./test_runner

clean:
	rm -f test_runner
