import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DividerModule } from 'primeng/divider';



@Component({
    selector: 'app-bloqueo',
    templateUrl: 'bloqueo.html',
    standalone: true,
    imports: [SharedModule, LovOperPlazoComponent, DividerModule]
})
export class BloqueoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperPlazoComponent, { static: false })
    private lovOperacion: LovOperPlazoComponent;

    public lconcepto: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TplaOperacionBloqueo', 'BLOQUEO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.registro.cconcepto === undefined) {
            this.mostrarMensajeError('CONCEPTO DE BLOQUEO REQUERIDO');
            return;
        }
        if (this.estaVacio(this.registro.montooriginal) || this.registro.montooriginal <= 0) {
            this.mostrarMensajeError('EL MONTO DEBE SER MAYOR A CERO');
            return;
        }
        this.registro.pk.coperacion = this.mcampos.coperacion;
        super.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.crearDtoMantenimiento();
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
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
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const conConsBlq = super.crearConsulta('TplaConceptoBloqueo', 'Y', 't.nombre', null, null, {});
        conConsBlq.cantidad = 20;
        this.addConsultaCatalogos('CONSBLQ', conConsBlq, this.lconcepto, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

}
