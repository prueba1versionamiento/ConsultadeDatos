import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-pruimp',
    templateUrl: 'pruebaImpresion.html',
    standalone: true,
    imports: [SharedModule, ImprimirComponent],
})
export class PruebaImpresionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenCanales', 'CANAL', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    public imprimecabecera() {
        const textocabecera = "\n                                                      046000000013   \n                                                      PEDRO HUILCAREMA JANETA               \n                                                      0601093354          \n\n\n\n\n\n\n\n\n\n\n\n\n\n\n";

        this.imprimir.impresionService.imprimirTextoPlano(textocabecera, this.appService.dtoServicios.mradicacion.host_imp_slip);
    }

    public imprimemovimiento() {
        const textomovimeinto = "\n\n\n\n\n\n\n\n                   2021-11-01            +1.00            10.23  DEP        13a6 \n                   2021-11-01            +2.00            12.23  DEP        3a0b \n                   2021-11-01           +40.00            52.23  DEP        456c \n                   2021-11-01           +23.00            75.23  DEP        4387 \n                   2021-11-01            +1.22            76.45  DEP        4d1f \n                   2021-11-01            +1.22            77.67  DEP        c319 \n                   2021-11-01           +12.12            89.79  DEP        5431 \n                   2021-11-01           +23.44           113.23  DEP        de47 \n                   2021-11-01            +2.34           115.57  DEP        4256 \n                   2021-11-01             +.23           115.80  DEP        1fce \n                   2021-11-01            +3.33           119.13  DEP        1e93 \n                   2021-11-01            +2.33           121.46  DEP        2b38 \n                   2021-11-01      +123,123.41       123,244.87  DEP        1624 \n                   2021-11-01            +1.23       123,246.10  DEP        2386 \n                   2021-11-01           +32.44       123,278.54  DEP        252d \n                   2021-11-01           +23.44       123,301.98  DEP        a6d7 \n                   2021-11-01           +23.44       123,325.42  DEP        11e0 \n                   2021-11-01           +23.44       123,348.86  DEP        14a8 \n                   2021-11-01            +2.34       123,351.20  DEP        5a28 \n                   2021-11-01            +1.21       123,352.41  DEP        cb59 \n                   2021-11-01           +32.44       123,384.85  DEP        3aea \n                   2021-11-01            +3.44       123,388.29  DEP        2bfe \n                   2021-11-01            +3.24       123,391.53  DEP        3e48 \n                   2021-11-01            +3.45       123,394.98  DEP        f524 \n                   2021-11-01            +7.68       123,402.66  DEP        11ea \n                   2021-11-01            +5.46       123,408.12  DEP        4c64 \n\n\n\n\n\n";

        this.imprimir.impresionService.imprimirTextoPlano(textomovimeinto, this.appService.dtoServicios.mradicacion.host_imp_slip);
    }

    public imprimerecibo() {
        const textocabecera = "COOPERATIVA   FERNANDO DAQUILEMA\n\nSucursal: MATRIZ\nProducto: CUENTAS VISTA\nTipo   : AHORROS VISTA\nRETIRO CON LIBRETA\n========================================\nCuenta : 046000000013\nIdent  : 0601093354\nNombre : HUILCAREMA JANETA PEDRO \nRef    : 211103150851125-836135\nRet. Efectivo: 3.44\nTotal : 3.44\nCajero : ADMIN\nFecha  : 2021-11-03 15:08:51.129\n\n\n\nFirma     ________________________\n\n\n\n";

        this.imprimir.impresionService.imprimirTextoPlano(textocabecera, this.appService.dtoServicios.mradicacion.host_imp_recibo, true, true);
    }
}
