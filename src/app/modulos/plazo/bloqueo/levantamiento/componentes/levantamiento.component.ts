import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovBloqueoComponent } from '../../../lov/bloqueo/componentes/lov.bloqueo.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-levantamiento',
    templateUrl: 'levantamiento.html',
    standalone: true,
    imports: [SharedModule, LovOperPlazoComponent, LovBloqueoComponent]
})
export class LevantamientoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperPlazoComponent, { static: false })
    private lovOperacion: LovOperPlazoComponent;

    @ViewChild(LovBloqueoComponent, { static: false })
    private lovBloqueo: LovBloqueoComponent;

    public total = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }



    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.secbloqueo)) {
            this.mostrarMensajeError('SELECCIONE UN BLOQUEO A REALIZAR EL LEVANTAMIENTO');
            return;
        }
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.lmantenimiento = []; // Encerar Mantenimiento

        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }



    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionPlazo(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.mostrarLovBloqueo();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionPlazo(): void {
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionPlazoSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mostrarLovBloqueo();
    }

    /**Muestra lov de bloqueos de operaciones a la vista. */
    mostrarLovBloqueo(): void {
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeInfo('SELECCIONE UNA OPERACIÓN DE PLAZO FIJO');
            return;
        }
        this.lovBloqueo.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
        this.lovBloqueo.consultar();
        this.lovBloqueo.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovBloqueoSelec(reg: any): void {
        this.rqMantenimiento.secbloqueo = reg.registro.pk.secuencia;
        this.mcampos.montopendiente = reg.registro.montopendiente;
        this.mcampos.comentario = reg.registro.comentario;
    }

}
