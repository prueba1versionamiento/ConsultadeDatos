import { Component, OnInit, OnDestroy, Input } from "@angular/core";

@Component({
    selector: 'app-button-scroll',
    templateUrl: './button-scroll.html',
    styleUrls: ['./button-scroll.scss'],
    standalone: false
})
export class ButtonScrollComponent implements OnInit, OnDestroy {

    public downScrollVisible: boolean = true;
    public upScrollVisible: boolean = false;

    public ngOnInit(): void {
        window.addEventListener('scroll', this.handleScrollEvent.bind(this));
    }

    public ngOnDestroy(): void {
        window.removeEventListener('scroll', this.handleScrollEvent.bind(this));
    }

    public upTop() {
        window.scrollTo({ top: 0 });
    }

    public downBottom() {
        window.scrollTo({ top: document.querySelector('body').scrollHeight });
    }

    private handleScrollEvent(): void {
        if (window.scrollY < 80) {
            this.upScrollVisible = false;
            this.downScrollVisible = true;
        }
        if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 80)) {
            this.downScrollVisible = false;
            this.upScrollVisible = true;
        }
    }
}