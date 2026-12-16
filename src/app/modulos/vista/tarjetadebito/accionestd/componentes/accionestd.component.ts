import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTarjetadebitoComponent } from '@cima/modulos/vista/lov/tarjetadebito/componentes/lov.tarjetadebito.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { ChequesLocalesModule } from '@cima/modulos/caja/cheques/cheques.module';

@Component({
    selector: 'app-accionestd',
    templateUrl: 'accionestd.html',
    standalone: true,
    imports: [SharedModule, JasperModule, ChequesLocalesModule, LovTarjetadebitoComponent]
})
export class AccionestdComponent extends BaseComponent implements OnInit {

    @ViewChild(LovTarjetadebitoComponent, { static: true })
    private lovTarjetadebitoComponent: LovTarjetadebitoComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public tarjetavalida = false;
    public ejecutado = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        super.consultar();
    }
    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 20;
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_fcontable = this.appService.dtoServicios.mradicacion.fcontable;
        this.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }


    /**Se llama automaticamente luego de ejecutar una consulta.7 */
    public postQuery(resp: any) {
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.ejecutado === true) {
            this.mostrarMensajeError("TRANSACCIÓN YA EJECUTADA, POR FAVOR RECARGUE EL FORMULARIO");
            return;
        }

        if (this.tarjetavalida === false) {
            this.mostrarMensajeError(this.mcampos.observacion);
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.rqMantenimiento.cardId = this.mcampos.id;
        this.rqMantenimiento.comentario = this.mcampos.cservicio;
        this.rqMantenimiento.documento = this.mcampos.nplanillas;
        this.rqMantenimiento.ntarjeta = this.mcampos.maskedNumber;

        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.tarjetavalida = false;
        this.ejecutado = true;
    }

    mostrarLovTarjetadebitoVista(): void {
        this.lovTarjetadebitoComponent.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovTarjetadebitoVistaSelec(reg: any): void {
        this.mcampos = reg.registro.mcampos;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.mcampos.tipoidentificacion = reg.registro.mcampos.tipoidentificacion;
        this.mcampos.id = reg.registro.id;
        this.mcampos.maskedNumber = reg.registro.maskedNumber;
        this.mcampos.puedeActivar = reg.registro.puedeActivar;
        this.mcampos.puedeAnular = reg.registro.puedeAnular;
        this.mcampos.puedeBloquear = reg.registro.puedeBloquear;
        this.mcampos.puedeCambiarPin = reg.registro.puedeCambiarPin;
        this.mcampos.requestDate = reg.registro.requestDate;
        this.mcampos.state = reg.registro.state;
        this.mcampos.stateDetail = reg.registro.stateDetail;
        this.mcampos.accounts = reg.registro.accounts[0];
        this.mcampos.observacion = reg.registro.observacion;
        if (this.mcampos.id) {
            if (this.mod == 5 && this.tran == 112) {
                if (this.mcampos.puedeCambiarPin == 1)
                    this.tarjetavalida = true;
            } else if (this.mod == 5 && this.tran == 111) {
                if (this.mcampos.puedeActivar == 1)
                    this.tarjetavalida = true;
            } else if (this.mod == 5 && this.tran == 110) {
                if (this.mcampos.puedeBloquear == 1)
                    this.tarjetavalida = true;
            } else if (this.mod == 5 && this.tran == 113) {
                if (this.mcampos.puedeAnular == 1)
                    this.tarjetavalida = true;
            } else {
                this.tarjetavalida = false;
                this.mcampos.observacion += " - ERROR: OPCIÓN " + this.mod + "-" + this.tran + " NO IMPLEMENTADA -";
            }
        }
        this.mcampos.observacion = this.mcampos.observacion.toUpperCase();
    }

    mostrarDetalleCheques(): void {
    }

    mostrarDetalleBilletes(): void {
    }

    fijarValorBilletes(data: any) {
    }
}
