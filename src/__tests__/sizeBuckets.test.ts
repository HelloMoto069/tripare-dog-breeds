import {sizeBandFromWeight, SIZE_BAND_ORDER} from '../utils/sizeBuckets';

describe('sizeBandFromWeight (kg)', () => {
  it('categorises a toy breed as small', () => {
    expect(sizeBandFromWeight({min: 3, max: 6}, {min: 2, max: 5})).toBe('small');
  });

  it('categorises a mid-sized breed as medium', () => {
    expect(sizeBandFromWeight({min: 15, max: 22}, {min: 12, max: 18})).toBe('medium');
  });

  it('categorises a large breed as large', () => {
    expect(sizeBandFromWeight({min: 30, max: 40}, {min: 25, max: 35})).toBe('large');
  });

  it('categorises a mastiff-sized breed as giant', () => {
    expect(sizeBandFromWeight({min: 70, max: 100}, {min: 55, max: 80})).toBe('giant');
  });

  it('bucket order matches the declared ordering', () => {
    expect(SIZE_BAND_ORDER).toEqual(['small', 'medium', 'large', 'giant']);
  });

  it('averages male/female midpoints for dimorphic breeds', () => {
    // Male 30-36 / Female 25-30 → midpoints 33 / 27.5 → avg 30.25 → large
    expect(sizeBandFromWeight({min: 30, max: 36}, {min: 25, max: 30})).toBe('large');
  });

  it('edge of bucket: 10 kg is medium, 9.9 is small', () => {
    expect(sizeBandFromWeight({min: 10, max: 10}, {min: 10, max: 10})).toBe('medium');
    expect(sizeBandFromWeight({min: 9, max: 10}, {min: 9, max: 10})).toBe('small');
  });

  it('handles missing weight by defaulting to medium', () => {
    expect(sizeBandFromWeight(undefined, undefined)).toBe('medium');
  });

  it('handles half-missing ranges (only min or only max)', () => {
    expect(sizeBandFromWeight({min: 5}, {max: 6})).toBe('small');
  });
});
