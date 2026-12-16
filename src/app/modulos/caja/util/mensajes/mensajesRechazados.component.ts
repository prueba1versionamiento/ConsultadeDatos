import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { AlertService } from "@cima/libreria/servicios/cima-lib-alert.service";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";

@Component({
    selector: "app-msg-rechazados",
    template: `<div class="col-span-12"> <app-alert-dialog> </app-alert-dialog> </div>`,
    standalone: false
})
export class MensajesRechazadosComponent extends BaseComponent implements OnInit {

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, "ABSTRACT", "MESAJESRECHAZADOS", false, false);
    }

    ngOnInit() {
        this.componentehijo = this;
    }

    procesarMensajes(resp: any) {
        let lmensajes: string[];
        if (this.estaVacio(resp) || this.estaVacio(resp.mensajes)) return;

        lmensajes = resp.mensajes;

        if (lmensajes.length == 0) return;
        // mensajes de alerta.
        this.alertService.mostrarAlerta(
            this.construirComentarios(lmensajes),
            true
        );
    }

    construirComentarios(lcomentarios) {
        let mensaje = "";
        if (this.estaVacio(lcomentarios)) {
            return mensaje;
        }

        for (const msg of lcomentarios) {
            mensaje = mensaje + '<div class="card">' + msg + "</div>";
        }

        return mensaje;
    }


}
