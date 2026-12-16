import { Component, OnInit, AfterViewInit, ViewChild, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccordionModule } from 'primeng/accordion';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-facetec-api',
  templateUrl: 'facetecApi.html',
  standalone: true,
  imports: [SharedModule, AccordionModule, ScrollPanelModule],
})
export class FacetecApiComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  private api_key_zima_digital

  public lresultados: any[] = [];

  selectedData: any;

  imagenSeleccionada: any;

  tipodedato: any;

  public lfacetelicencias: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService, private readonly consultaGenericaService: ConsultaGenericaService, private readonly configService: ConfigService) {
    super(router, appService, 'ConsultaFacetecApiDto', 'LFACETECAPI', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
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

  consultarFacetec(ejecutar?: boolean) {
    if (this.estaVacio(this.mcampos.tipolicencia)) {
      this.mostrarMensajeError('TIPO DE LICENCIA REQUERIDO');
      return;
    }
    let esconsulta: boolean = ejecutar != null ? false : true;
    this.lresultados = [];

    let consulta: any = {
      esconsulta: esconsulta,
      cusuario: this.appService.dtoServicios.mradicacion.cusuario,
      cmodulo: this.mod,
      ctransaccion: this.tran,
      ccanal: this.mcampos.tipolicencia
    };

    this.ejecutaConsulta(environment.ZIMA_DIGITAL_API + `/facetec/actualizar-facetec-api`, consulta, true);
  }


  limpiarCacheFacetec() {
    let consulta: any = {};
    this.ejecutaConsulta(environment.ZIMA_DIGITAL_API + `/facetec/actualizar-cache`, consulta, true);
  }



  ejecutaConsulta(url: string, consulta: any, loading: boolean) {
    let cabeceraPeticionServApi: any = { "cc": environment.ccanal, "ZIMA-API-KEY": this.api_key_zima_digital };
    this.consultaGenericaService.ejecutarConsultaGenericaPost(url, consulta, loading, cabeceraPeticionServApi).subscribe({
      next: (resp: any) => {
        if (resp.cod != 'OK') {
          return;
        }
        this.postQuery(resp);
      }
      ,
      error: (error: any) => {
        this.appService.dtoServicios.manejoError(this.tabid, error);
      }
    });
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }



  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }


  grabar(): void {

  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltroparametros = {
      "pk_codigo": "API-KEY-ZIMA-DIGITAL"
    };
    const consultaParametros = super.crearConsulta('TcarParametros', 'Y', 't.nombre', mfiltroparametros, null, null);
    this.addConsultaCatalogos('TCARPARAMETROS', consultaParametros, null, null);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp: any) {
    if (resp.cod === 'OK') {
      if (!this.estaVacio('TCARPARAMETROS')) {
        this.api_key_zima_digital = resp.TCARPARAMETROS[0].texto;

        this.lfacetelicencias.push({ label: 'WEB', value: 'BDW' });
        this.lfacetelicencias.push({ label: 'MÓVIL', value: 'GMO' });

      }
    }
  }
}