import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-empleado-cargo',
    templateUrl: 'lov.empleadoCargo.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent],
})
export class LovEmpleadoCargoComponent extends BaseComponent implements OnInit {

    showDialogPersona() {
        throw new Error('Method not implemented.');
    }

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    public lovPersonas: LovPersonasComponent;

    @Output() eventoCargo = new EventEmitter();

    @Input() esCargoActivo: boolean = false;
    @Input() esEmpleado: boolean = false;


    displayLov = false;


    public codigo: any;

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TthuEmpleadoCargo', 'LOVEMPLEADOCARGO', false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'LOVEMPLEADOCARGO';
        this.rqConsulta.cpersona = this.mcampos.cpersona;
        this.rqConsulta.esCargoActivo = this.esCargoActivo;
        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        consulta.addFiltroCondicion('pk', this.mfiltros.pk, '=');
        return consulta;
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        super.limpiarMensajes();
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.mfiltros.cpersona = this.mcampos.cpersona;
            this.consultar();
            this.showDialog();
        }
    }


    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    public seleccionaRegistro(evento) {
        const registro = evento.data;
        registro.mcampos = this.mcampos;
        this.codigo = registro.codigo;
        this.eventoCargo.emit({ registro });
        // para oculatar el dialogo.
        this.displayLov = false;

        // mensajes de alerta.
        if (!this.estaVacio(evento.data.alertacliente)) {
            this.alertService.mostrarAlerta(this.construirComentarios(evento.data.alertacliente), true);
        }
    }

    construirComentarios(lcomentarios) {
        let mensaje = '';
        if (this.estaVacio(lcomentarios)) {
            return mensaje;
        }

        for (const msg of lcomentarios) {
            mensaje = mensaje + '<div class="card">' + msg + '</div>';
        }

        return mensaje;
    }

    showDialog() {
        this.displayLov = true;
    }
}
