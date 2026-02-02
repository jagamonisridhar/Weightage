import { TestBed } from '@angular/core/testing';
import { WeightageComponent } from './weightage.component';

describe('WeightageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeightageComponent],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(WeightageComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'ezdoor-weightage' title`, () => {
    const fixture = TestBed.createComponent(WeightageComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('ezdoor-weightage');
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(WeightageComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, ezdoor-weightage');
  });
});
