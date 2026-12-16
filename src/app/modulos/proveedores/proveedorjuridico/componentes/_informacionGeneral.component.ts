import { PersonaJuridicaComponent } from './_personaJuridica.component';
import { PersonaDetalleComponent } from './_personaDetalle.component';
import { AdquisicionProveedorComponent } from './_adquisicionProveedor.component';
import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovActividadEconomicaComponent } from '@cima/modulos/generales/lov/actividadeconomica/componentes/lov.actividadEconomica.component';

@Component({
  selector: 'app-informacion-general-jur',
  templateUrl: '_informacionGeneral.html',
  standalone: true,
  imports: [SharedModule, LovActividadEconomicaComponent]
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {


  @Input()
  juridica: PersonaJuridicaComponent;

  @Input()
  detalle: PersonaDetalleComponent;

  @Input()
  adquisicion: AdquisicionProveedorComponent;

  // true en creacion, se actualiza luego de la consulta en el componente creacionNatrales.component
  public ldecisioncalificacion: SelectItem[] = [{ label: '...', value: null }];
  public mostrareditar = false;

  public mostrarDialogoReporte = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    if (this.tran === 2) {
      this.mostrareditar = true;
    }
    this.mcampos.fmaxima = this.fechaactual;
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    if (!this.estaVacio(this.juridica.registro.cpaisconstitucion) && this.juridica.registro.cpaisconstitucion === 'EC' && this.estaVacio(this.juridica.registro.cpersonarepresentantelegal)) {
      super.mostrarMensajeError('EL REPRESENTANTE LEGAL ES REQUERIDO PARA EMPRESAS CONSTITUIDAD EN EL PAÍS');
      this.editable = true;
      this.formeditable = true;
      return;
    }

    if (!this.estaVacio(this.juridica.registro.cpaisconstitucion) && this.juridica.registro.cpaisconstitucion === 'EC' && this.detalle.registro.identificacion.length > 3) {
      const tercerdigito = this.detalle.registro.identificacion.substr(2, 1);
      if (tercerdigito !== '6' && tercerdigito !== '9') {
        this.editable = true;
        this.formeditable = true;
        super.mostrarMensajeError('EL TERCER DÍGITO DEL RUC PARA EMPRESAS PUBLICAS TIENE QUE SER (6) Y PARA EMPRESAS PRIVADAS (9)');
        return;
      }
    }
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  public selectRegistro(registro: any) {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    // No existe para el padre
  }
  // Fin CONSULTA *********************

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consultactiporetiro = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9455 }, {});
    this.addConsultaCatalogos('TIPODECISIONCALIFICACION', consultactiporetiro, this.ldecisioncalificacion, super.llenaListaCatalogo, 'pk.cdetalle');
    this.ejecutarConsultaCatalogos();
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  mostrarDialogoReportes() {
    this.mostrarDialogoReporte = true;
  }

  cerrarDialogoReportes() {
    this.mostrarDialogoReporte = false;
  }

  public postCommit(resp: any) {
  }


}
