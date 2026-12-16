import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

@Component({
	selector: 'app-llenar-indicadores',
	templateUrl: 'llenarIndicadores.html',
	standalone: false
})
export class LlenarIndicadoresComponent extends BaseComponent implements OnInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

	public lmeses: SelectItem[] = [{ label: '...', value: null }];

	constructor(router: Router, appService: AppService) {
		super(router, appService, 'Abstract', 'LLENARINDICADORES', false, false);
		this.componentehijo = this;
	}

	ngOnInit() {
		super.init(this.formFiltros);
		this.consultarCatalogos();
		this.rqMantenimiento.anio = this.anioactual;
	}


	// Inicia CONSULTA *********************
	consultar() {
	}

	// Fin CONSULTA *********************

	// Inicia MANTENIMIENTO *********************
	grabar(): void {
		if (!this.formFiltrosBase.valid) {
			this.mostrarMensajeError('INGRESE DATOS OBLOGATORIOS');
			return;
		}
		if (this.rqMantenimiento.mesfin < this.rqMantenimiento.mesinicio) {
			this.mostrarMensajeError('MES DESDE NO PUEDE SER MAYOR AL MES HASTA');
			return;
		}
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
	}

	consultarCatalogos(): any {
		this.encerarConsultaCatalogos();
		const mfiltrosDestino: any = { pk_ccatalogo: 4 };
		const consultaDestino = super.crearConsulta('TgenCatalogoDetalle', 'Y', 'pk.cdetalle', mfiltrosDestino, {});
		consultaDestino.cantidad = 20;
		this.addConsultaCatalogos('DESTINOFIN', consultaDestino, this.lmeses, super.llenaListaCatalogo, 'pk.cdetalle');

		this.ejecutarConsultaCatalogos();
	}

}
