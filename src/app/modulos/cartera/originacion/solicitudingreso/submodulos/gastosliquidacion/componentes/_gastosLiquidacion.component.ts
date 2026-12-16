import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-gastos-liq',
    templateUrl: '_gastosLiquidacion.html',
    standalone: true,
    imports: [SharedModule]
})
export class GastosLiquidacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lmoneda: SelectItem[] = [{ label: '...', value: null }];
    public lsaldo: SelectItem[] = [{ label: '...', value: null }];


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarSolicitudGastosLiquida', 'TCARSOLICITUDGASTOSLIQUIDA', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        // No existe para la consulta de tabla amortizacion
    }

    actualizar() {
        // No existe para la consulta de tabla amortizacion
    }

    eliminar() {
        // No existe para la consulta de tabla amortizacion
    }

    cancelar() {
        // No existe para la consulta de tabla amortizacion
    }

    public selectRegistro(registro: any) {
        // No existe para la consulta de tabla amortizacion
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mfiltros.pk_csolicitud)) {
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public consultarAnterior() {
        if (this.mcampos.csolicitud === 0 || this.mcampos.csolicitud === undefined) {
            this.mostrarMensajeError('SOLICITUD REQUERIDA');
            return;
        }
        super.consultarAnterior();
    }

    public consultarSiguiente() {
        if (this.mcampos.csolicitud === 0 || this.mcampos.csolicitud === undefined) {
            this.mostrarMensajeError('SOLICITUD REQUERIDA');
            return;
        }
        super.consultarSiguiente();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltrosesp.fpago = 'is null';
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.calculaTotales();
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        // No existe para la consulta de tabla amortizacion
    }

    public crearDtoMantenimiento() {
        // No existe para la consulta de tabla amortizacion
    }

    public postCommit(resp: any) {
        // No existe para la consulta de tabla amortizacion
    }

    /**
     * Calcula totales de gastos.
     */
    private calculaTotales() {
        this.mcampos.totalgastos = 0;
        this.mcampos.totalfinanciar = 0;
        if (this.lregistros !== null) {
            for (const i in this.lregistros) {
                if (this.lregistros.hasOwnProperty(i)) {
                    const reg = this.lregistros[i];
                    if (reg.fpago = null) {
                        continue;
                    }
                    this.mcampos.totalgastos = this.mcampos.totalgastos + reg.monto;
                    if (reg.financiar) {
                        this.mcampos.totalfinanciar = this.mcampos.totalfinanciar + reg.monto;
                    }
                }
            }
        }


    }


}
