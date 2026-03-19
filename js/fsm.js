export class StateMachine {
  constructor(initialState = "idle", transitions = {}) {
    this.state = initialState;
    this.transitions = transitions;
  }

  can(nextState) {
    const allowed = this.transitions[this.state] || [];
    return allowed.includes(nextState);
  }

  set(nextState) {
    if (this.state === nextState) return;
    if (this.can(nextState) || !this.transitions[this.state]) {
      this.state = nextState;
    }
  }

  is(state) {
    return this.state === state;
  }
}
