import { Component, OnInit, AfterViewInit, ViewChild, Input } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SolicitudComponent } from "./_solicitud.component";
import { environment } from "src/environments/environment";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-datos-generales",
    templateUrl: "_datosGenerales.html",
    standalone: true,
    imports: [SharedModule]
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild("formularioSolicitud", { static: true }) formularioSolicitud: NgForm;

    @Input() solicitud: SolicitudComponent;

    public ctipoarreglopago: String;
    public digitalizarDocumentos: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "INFORMACIONGENERAL", true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
        this.digitalizarDocumentos = environment.TCAR_DIG_DOCUMENTO;
        this.mcampos.asistenciamedica = true;
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    public selectRegistro(registro: any) {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        // No existe para el padre
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        // No existe para el padre
    }

    public permiteCambioMonto(): boolean {
        if (this.estaVacio(this.ctipoarreglopago)) {
            return true;
        }
        // tran 108 alivio financiero permite aumento en la nueva operacion
        if (
            (this.ctipoarreglopago === "REF" ||
                this.ctipoarreglopago === "RES") &&
            this.tran !== 108
        ) {
            return false;
        }
        return true;
    }

    mostrarCamposDpf(): boolean {
        // muestra los imputs para los valores del dpf para la transaccion (simulacion de credito) y si es backtoback
        return this.solicitud.registro.backtoback && this.tran === 104;
    }

    mostrarCamposDaquiVehicular(): boolean {
        // muestra los imputs para los valores del producto daquivehicular para la transaccion (simulacion de credito)
        return (this.solicitud.registro.cproducto === 2 && this.solicitud.registro.ctipoproducto === 3 && this.tran === 104);
    }
}
