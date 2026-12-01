export const locationState = $state({
	currentLocationId: 0
});

export function setCurrentLocationId(id: number) {
	locationState.currentLocationId = Number(id) || 0;
}
