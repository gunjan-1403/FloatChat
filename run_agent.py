"""Interactive CLI chat loop for FloatChat."""

from langchain_core.messages import HumanMessage

from floatchat.agent.agent import build_agent


def main():
    print("FloatChat Agent - ARGO Data Assistant")
    print("=" * 50)
    print("Ask anything about Indian Ocean, Arabian Sea, or Bay of Bengal floats.")
    print("Type 'quit' to exit.\n")

    try:
        agent = build_agent()
    except ValueError as exc:
        print(f"Configuration error: {exc}")
        return

    while True:
        query = input("You: ").strip()
        if query.lower() in ("quit", "exit", "q"):
            break
        if not query:
            continue

        result = agent.invoke({"messages": [HumanMessage(content=query)]})
        print(f"\nFloatChat: {result['messages'][-1].content}\n")


if __name__ == "__main__":
    main()
