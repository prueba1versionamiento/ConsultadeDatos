import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-validacion-pepsIndirectos',
    templateUrl: 'validacionPepsIndirectos.html',
    standalone: true,
    imports: [SharedModule]
})
export class ValidacionPepsIndirectosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;



    public pepsIndirectos: Array<any> = []

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TperPepsIndirectos', 'VALIDARPEPSINDIRECTOS', false);
        this.componentehijo = this;
    }
    msgs: Message[];

    ngOnInit() {
        super.init(this.formFiltros);
        this.registro.pk = null

    }

    ngAfterViewInit() {
        this.consultar();
    }

    crearNuevo() {
        super.crearNuevo();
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

    public ejecutarCons(event) {
        this.consultar();
    }

    consultar() {
        this.consultarPespIndirectos();
        super.consultar();
    }





    validaFiltrosConsulta(): boolean {
        return true;
        // return super.validaFiltrosRequeridos();
    }
    /* validaGrabar() {
         return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
     }*/
    public postQuery(resp: any) {

        super.postQueryEntityBean(resp);
    }



    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento()

        super.grabar();
    }

    public crearDtoMantenimiento() {

        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        this.pepsIndirectos = [];
        if (resp.cod == 'OK') {
            this.pepsIndirectos = resp.listaeliminados
            this.consultar();
        }
    }



    public consultarPespIndirectos(): Consulta {
        this.fijarFiltrosConsulta()
        const consultaPepsIndirectos = super.crearConsulta('TperPepsIndirectos', 'Y', 't.apellidosnombres', {}, this.mfiltrosesp)
        consultaPepsIndirectos.cantidad = 100;
        this.addConsulta(consultaPepsIndirectos);
        return consultaPepsIndirectos;

    }
    private fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios;
    }
}
