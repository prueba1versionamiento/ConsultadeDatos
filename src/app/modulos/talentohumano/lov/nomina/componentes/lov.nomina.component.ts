import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-nomina',
    templateUrl: 'lov.nomina.html',
    standalone: true,
    imports: [SharedModule]
})
export class LovNominaComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoCliente = new EventEmitter();

    public ltiponomina: SelectItem[] = [{ label: '...', value: null }];

    public lmes: SelectItem[] = [{ label: '...', value: null }];

    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuNomina', 'LOVNOMINA', false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
        this.consultarCatalogos();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TthuTipoNomina', 'nombre', 'ntiponomina', 't.pk.ctiponomina=i.pk');
        consulta.addSubquery('TthuMes', 'nombre', 'nmes', 't.pk.cmes=i.pk');
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    public seleccionaRegistro(evento) {
        this.eventoCliente.emit({ registro: evento.data });

        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaMes = super.crearConsulta('TthuMes', 'Y', 't.pk', {}, {});
        consultaMes.cantidad = 20;
        this.addConsultaCatalogos('MES', consultaMes, this.lmes, super.llenaListaCatalogo, 'pk');

        const consultaTipoNomina = super.crearConsulta('TthuTipoNomina', 'Y', 't.nombre', {}, {});
        consultaTipoNomina.cantidad = 20;
        this.addConsultaCatalogos('TIPONOMINA', consultaTipoNomina, this.ltiponomina, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

}
