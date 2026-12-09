/* The worked example from "Thinking in AI-UI" (../../thinking-in-ai-ui.md): a panel that sends a question to a
  server and shows the answer as it streams back (server-sent events), with a status line, an Ask button
  that is only enabled when there's something to ask, and the earlier conversation loaded on start. */

import { tag } from '../../../module/esm/ai-ui.js';

const { div, p, button, textarea } = tag();

/* ---- Data: async generators and plain functions. No DOM in here. ---- */

type AnswerEvent =
  | { type: 'text-delta', delta: string }
  | { type: 'tool', name: string }
  | { type: 'error', error: string }
  | { type: 'done' };

interface Message { role: 'user' | 'assistant', text: string }

interface AnswerState { text: string, status: string, done: boolean }

const TOOL_STATUS: Record<string, string> = {
  search: 'Searching…',
  fetch: 'Getting the numbers…'
};

/* The events in a server-sent event stream. The `finally` runs however iteration stops, including when the
  element displaying the answer is removed from the page, which stops the request. */
async function* serverEvents<T>(url: string, body: unknown): AsyncGenerator<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok || !res.body)
    throw new Error(`The server is unavailable (${res.status})`);

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  try {
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) return;
      buffer += value;
      let end: number;
      while ((end = buffer.indexOf('\n\n')) >= 0) {
        const data = buffer.slice(0, end).split('\n')
          .filter(line => line.startsWith('data: '))
          .map(line => line.slice(6))
          .join('\n');
        buffer = buffer.slice(end + 2);
        if (data) yield JSON.parse(data) as T;
      }
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}

/* The state of an answer after each event: a complete snapshot each time, not the change */
async function* answerStates(question: string): AsyncGenerator<AnswerState> {
  const state: AnswerState = { text: '', status: 'Thinking…', done: false };
  try {
    for await (const event of serverEvents<AnswerEvent>('./ask', { question })) {
      if (event.type === 'text-delta') {
        state.text += event.delta;
        state.status = '';
      } else if (event.type === 'tool') {
        state.status = TOOL_STATUS[event.name] ?? 'Working…';
      } else if (event.type === 'error') {
        state.status = `Something went wrong: ${event.error}`;
      }
      yield { ...state };
    }
  } catch (ex) {
    state.status = `Something went wrong: ${ex instanceof Error ? ex.message : ex}`;
  }
  yield { ...state, done: true };
}

async function loadHistory(): Promise<Message[]> {
  const res = await fetch('./history');
  return res.ok ? (await res.json()).messages : [];
}

/* Calls `done` when `source` finishes, or when its consumer stops early */
async function* withFinally<T>(source: AsyncIterable<T>, done: () => void) {
  try {
    yield* source;
  } finally {
    done();
  }
}

/* ---- Presentation ---- */

/* A stateless fragment can be a plain function that returns tags */
const paragraphs = (text: string) => text.split(/\n{2,}/).map(para => p(para));

const Question = div.extended({
  override: { className: 'Question' }
});

/* A message from the history: nothing changes, so nothing is dynamic */
const HistoryMessage = (m: Message) => m.role === 'user'
  ? Question(m.text)
  : div({ className: 'Answer' }, paragraphs(m.text));

/* An answer that streams in. Its state is an iterable property, driven by the stream. Its layout binds to that
  state: the text, the status line, and whether the status line is shown. */
const Answer = div.extended({
  styles: `.Answer .status { color: #888; font-style: italic; }`,
  override: {
    className: 'Answer'
  },
  declare: {
    question: '',
    /** Resolves when the answer has finished (or the element has been removed) */
    finished: Promise.resolve() as Promise<void>
  },
  iterable: {
    state: { text: '', status: 'Thinking…', done: false } as AnswerState
  },
  constructed() {
    // Assigning a stream via `attributes` sets `this.state` from each value it yields, and stops the stream if
    // this element is removed from the document
    this.finished = new Promise<void>(resolve => {
      this.attributes = { state: withFinally(answerStates(this.question), resolve) };
    });

    return [
      div({ className: 'text' }, this.state.map!(s => paragraphs(s.text))),
      div({
        className: 'status',
        style: { display: this.state.map!(s => s.status ? '' : 'none') }
      }, this.state.map!(s => s.status))
    ];
  }
});

const AskPanel = div.extended({
  styles: `.AskPanel #log { max-height: 30em; overflow-y: auto; }
  .AskPanel .Question { font-weight: bold; }`,
  override: {
    className: 'AskPanel'
  },
  ids: {
    log: div,
    question: textarea
  },
  iterable: {
    busy: false as boolean
  },
  declare: {
    /** Ask a question, and wait for the answer to finish */
    async ask(question: string) {
      question = question.trim();
      if (!question || this.busy == true) return;

      const answer = Answer({ question });
      this.ids.log.append(Question(question), answer);
      this.busy = true;
      await answer.finished;
      this.busy = false;
    },
    clear() {
      this.ids.log.replaceChildren();
    }
  },
  constructed() {
    // A method used by two handlers. Being in the closure, it isn't part of the element's public interface.
    const submit = () => {
      const question = this.ids.question.value;
      this.ids.question.value = '';
      this.ask(question);
    };

    // The earlier conversation, shown when it arrives
    const history = loadHistory().then(messages => messages.map(HistoryMessage));

    return [
      div({ id: 'log' }, history),
      textarea({
        id: 'question',
        rows: 3,
        placeholder: this.busy.map!(busy => busy ? 'Answering…' : 'Ask a question'),
        onkeydown: (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }
      }),
      div(
        button({ onclick: () => this.clear() }, 'Clear'),
        button({
          // Re-evaluated once #question is in the document, then whenever its text or `busy` changes
          disabled: this.when('input:#question', '@ready').merge(this.busy)
            .map(_ => this.busy == true || !this.ids.question.value.trim()),
          onclick: submit
        }, 'Ask')
      )
    ];
  }
});

document.body.append(AskPanel());
