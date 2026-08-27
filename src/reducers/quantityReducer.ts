import { useReducer, useCallback } from 'react';

export interface QuantityState {
    quantity: number;
}

export type QuantityAction =
    | { type: 'ADD' }
    | { type: 'REMOVE' }
    | { type: 'RESET' };

export const initialQuantityState: QuantityState = {
    quantity: 1,
};

export function quantityReducer(
    state: QuantityState,
    action: QuantityAction
): QuantityState {
    switch (action.type) {
        case 'ADD':
            return { quantity: state.quantity + 1 };
        case 'REMOVE':
            return { quantity: state.quantity > 1 ? state.quantity - 1 : 1 };
        case 'RESET':
            return { quantity: 1 };
        default:
            return state;
    }
}

// ✅ Export hook useQuantityReducer
export function useQuantityReducer(initialQty: number = 1) {
    const [state, dispatch] = useReducer(quantityReducer, {
        quantity: initialQty,
    });

    const increment = useCallback(() => {
        dispatch({ type: 'ADD' });
    }, []);

    const decrement = useCallback(() => {
        dispatch({ type: 'REMOVE' });
    }, []);

    const reset = useCallback(() => {
        dispatch({ type: 'RESET' });
    }, []);

    return {
        state,
        increment,
        decrement,
        reset,
        dispatch,
    };
}